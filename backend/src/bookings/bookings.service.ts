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
import { CreateBookingDto } from './booking.dto';
import { Booking, BookingDocument } from './booking.schema';

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Booking.name) private readonly bookingModel: Model<BookingDocument>,
    private readonly orchestration: OrchestrationService,
    private readonly partners: PartnerFactoryService,
  ) {}

  async create(userId: string, dto: CreateBookingDto) {
    // Ensures partner exists
    this.partners.get(dto.partnerCode);

    const booking = await this.bookingModel.create({
      userId,
      referenceId: `SF-${uuid().slice(0, 8).toUpperCase()}`,
      partnerCode: dto.partnerCode,
      status: 'PENDING',
      pickup: dto.pickup,
      drop: dto.drop,
      weightKg: dto.weightKg,
      pieces: dto.pieces,
      paymentMode: dto.paymentMode,
      codAmount: dto.codAmount,
      goodsValue: dto.goodsValue,
      serviceType: dto.serviceType || 'SURFACE',
      workflowSteps: this.orchestration.initialSteps(),
      trackingEvents: [],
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
}
