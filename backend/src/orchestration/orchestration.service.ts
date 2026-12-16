import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Booking, BookingDocument, WorkflowStep } from '../bookings/booking.schema';
import { PartnerFactoryService } from '../partners/partner-factory.service';
import { PartnerCreateRequest } from '../partners/partner.types';

/**
 * Step-based booking orchestration (portfolio stand-in for Temporal-style workflows).
 * Each step is persisted so failures are visible — no silent drops.
 */
@Injectable()
export class OrchestrationService {
  private readonly logger = new Logger(OrchestrationService.name);

  constructor(
    @InjectModel(Booking.name) private readonly bookingModel: Model<BookingDocument>,
    private readonly partners: PartnerFactoryService,
  ) {}

  initialSteps(): WorkflowStep[] {
    return [
      { name: 'VALIDATE', status: 'PENDING' },
      { name: 'CREATE_WITH_PARTNER', status: 'PENDING' },
      { name: 'GENERATE_LABEL', status: 'PENDING' },
      { name: 'REGISTER_TRACKING', status: 'PENDING' },
    ];
  }

  async run(bookingId: string): Promise<BookingDocument> {
    let booking = await this.bookingModel.findById(bookingId);
    if (!booking) throw new Error(`Booking ${bookingId} not found`);

    booking.status = 'ORCHESTRATING';
    await booking.save();

    try {
      await this.runStep(booking, 'VALIDATE', async () => {
        if (!booking.pickup.pincode || !booking.drop.pincode) {
          throw new Error('Pickup and drop pincode are required');
        }
        if (booking.paymentMode === 'COD' && !(booking.codAmount && booking.codAmount > 0)) {
          throw new Error('COD amount required for COD bookings');
        }
        if (booking.weightKg <= 0) {
          throw new Error('Weight must be positive');
        }
      });

      const partnerReq = this.toPartnerRequest(booking);

      await this.runStep(booking, 'CREATE_WITH_PARTNER', async () => {
        const partner = this.partners.get(booking.partnerCode);
        const result = await partner.createShipment(partnerReq);
        if (!result.success) {
          throw new Error(result.errorMessage || result.errorCode || 'Partner create failed');
        }
        booking.awbNumber = result.awbNumber;
        booking.partnerReference = result.partnerReference;
      });

      await this.runStep(booking, 'GENERATE_LABEL', async () => {
        const partner = this.partners.get(booking.partnerCode);
        const label = await partner.getLabel(booking.awbNumber!, partnerReq);
        if (!label.success) {
          throw new Error(label.errorMessage || 'Label generation failed');
        }
        booking.label = label.label;
      });

      await this.runStep(booking, 'REGISTER_TRACKING', async () => {
        booking.trackingEvents = [
          {
            code: 'BOOKED',
            message: `Shipment booked with ${booking.partnerCode}`,
            at: new Date(),
            location: booking.pickup.city,
          },
        ];
      });

      booking.status = 'CONFIRMED';
      booking.failureReason = undefined;
      await booking.save();
      this.logger.log(`Booking ${booking.referenceId} confirmed AWB=${booking.awbNumber}`);
      return booking;
    } catch (err: any) {
      const message = err?.message || 'Orchestration failed';
      booking.status = 'FAILED';
      booking.failureReason = message;
      await booking.save();
      this.logger.warn(`Booking ${booking.referenceId} failed: ${message}`);
      return booking;
    }
  }

  private async runStep(
    booking: BookingDocument,
    name: WorkflowStep['name'],
    fn: () => Promise<void>,
  ) {
    const step = booking.workflowSteps.find((s) => s.name === name);
    if (!step) throw new Error(`Missing workflow step ${name}`);

    step.status = 'RUNNING';
    step.startedAt = new Date();
    step.message = undefined;
    await booking.save();

    try {
      await fn();
      step.status = 'COMPLETED';
      step.finishedAt = new Date();
      step.message = 'OK';
      await booking.save();
    } catch (err: any) {
      step.status = 'FAILED';
      step.finishedAt = new Date();
      step.message = err?.message || 'Step failed';
      await booking.save();
      throw err;
    }
  }

  private toPartnerRequest(booking: BookingDocument): PartnerCreateRequest {
    return {
      referenceId: booking.referenceId,
      pickup: booking.pickup,
      drop: booking.drop,
      weightKg: booking.weightKg,
      pieces: booking.pieces,
      paymentMode: booking.paymentMode,
      codAmount: booking.codAmount,
      goodsValue: booking.goodsValue,
      serviceType: booking.serviceType,
    };
  }
}
