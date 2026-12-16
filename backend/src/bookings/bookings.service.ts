import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v4 as uuid } from 'uuid';
import { OrchestrationService } from '../orchestration/orchestration.service';
import { PartnerFactoryService } from '../partners/partner-factory.service';
import { PartnerCode } from '../partners/partner.types';
import { RatesService } from '../rates/rates.service';
import { CreateBookingDto } from './booking.dto';
import { Booking, BookingDocument } from './booking.schema';

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Booking.name) private readonly bookingModel: Model<BookingDocument>,
    private readonly orchestration: OrchestrationService,
    private readonly partners: PartnerFactoryService,
    private readonly rates: RatesService,
  ) {}

  async create(userId: string, dto: CreateBookingDto) {
    let partnerCode = dto.partnerCode as PartnerCode;

    const quoteInput = {
      fromPincode: dto.pickup.pincode,
      toPincode: dto.drop.pincode,
      fromState: dto.pickup.state,
      toState: dto.drop.state,
      weightKg: dto.weightKg,
      lengthCm: dto.lengthCm,
      widthCm: dto.widthCm,
      heightCm: dto.heightCm,
      paymentMode: dto.paymentMode,
      codAmount: dto.codAmount,
    };

    if ((dto as any).autoSelectCheapest || !partnerCode) {
      const best = this.rates.recommend(quoteInput);
      if (!best) {
        throw new BadRequestException('No serviceable partner for this lane');
      }
      partnerCode = best.partnerCode;
    }

    this.partners.get(partnerCode);
    const quote = this.rates.quoteOne(quoteInput, partnerCode);
    if (!quote.serviceable) {
      throw new BadRequestException(quote.message || 'Partner not serviceable');
    }

    const booking = await this.bookingModel.create({
      userId,
      referenceId: `SF-${uuid().slice(0, 8).toUpperCase()}`,
      partnerCode,
      status: 'PENDING',
      pickup: dto.pickup,
      drop: dto.drop,
      weightKg: dto.weightKg,
      lengthCm: dto.lengthCm,
      widthCm: dto.widthCm,
      heightCm: dto.heightCm,
      pieces: dto.pieces,
      paymentMode: dto.paymentMode,
      codAmount: dto.codAmount,
      goodsValue: dto.goodsValue,
      serviceType: dto.serviceType || 'SURFACE',
      workflowSteps: this.orchestration.initialSteps(),
      trackingEvents: [],
      quote: {
        partnerCode: quote.partnerCode,
        chargeableWeightKg: quote.chargeableWeightKg,
        basicFreight: quote.basicFreight,
        fuelSurcharge: quote.fuelSurcharge,
        codFee: quote.codFee,
        remoteAreaSurcharge: quote.remoteAreaSurcharge,
        gst: quote.gst,
        grandTotal: quote.grandTotal,
        etaDays: quote.etaDays,
        fromZone: quote.fromZone,
        toZone: quote.toZone,
      },
    });

    return this.orchestration.run(String(booking._id));
  }

  async list(userId: string) {
    return this.bookingModel.find({ userId }).sort({ createdAt: -1 }).lean().exec();
  }

  async getForUser(userId: string, id: string) {
    const booking = await this.bookingModel.findById(id).lean().exec();
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.userId !== userId) throw new ForbiddenException();
    return booking;
  }

  async getLabel(userId: string, id: string) {
    const booking = await this.getForUser(userId, id);
    if (booking.status !== 'CONFIRMED' || !booking.label) {
      throw new BadRequestException('Label available only for confirmed bookings');
    }
    return {
      referenceId: booking.referenceId,
      awbNumber: booking.awbNumber,
      partnerCode: booking.partnerCode,
      label: booking.label,
    };
  }

  async cancel(userId: string, id: string) {
    const booking = await this.bookingModel.findById(id).exec();
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.userId !== userId) throw new ForbiddenException();
    if (booking.status === 'CANCELLED') return booking;
    if (booking.status !== 'CONFIRMED' || !booking.awbNumber) {
      throw new BadRequestException('Only confirmed bookings with AWB can be cancelled');
    }

    const partner = this.partners.get(booking.partnerCode);
    const result = await partner.cancelShipment(booking.awbNumber);
    if (!result.success) {
      throw new BadRequestException(result.errorMessage || 'Partner cancel failed');
    }

    booking.status = 'CANCELLED';
    booking.trackingEvents.push({
      code: 'CANCELLED',
      message: 'Shipment cancelled with partner',
      at: new Date(),
    });
    await booking.save();
    return booking;
  }

  async retry(userId: string, id: string) {
    const booking = await this.bookingModel.findById(id).exec();
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.userId !== userId) throw new ForbiddenException();
    if (booking.status !== 'FAILED') {
      throw new BadRequestException('Only FAILED bookings can be retried');
    }

    booking.status = 'PENDING';
    booking.failureReason = undefined;
    booking.awbNumber = undefined;
    booking.partnerReference = undefined;
    booking.label = undefined;
    booking.workflowSteps = this.orchestration.initialSteps();
    await booking.save();
    return this.orchestration.run(String(booking._id));
  }
}
