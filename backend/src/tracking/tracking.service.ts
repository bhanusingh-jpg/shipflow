import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Booking, BookingDocument } from '../bookings/booking.schema';
import { TrackingWebhookDto } from './tracking.dto';

@Injectable()
export class TrackingService {
  constructor(@InjectModel(Booking.name) private readonly bookingModel: Model<BookingDocument>) {}

  async applyWebhook(dto: TrackingWebhookDto) {
    const booking = await this.bookingModel.findOne({ awbNumber: dto.awbNumber }).exec();
    if (!booking) throw new NotFoundException(`No booking for AWB ${dto.awbNumber}`);

    booking.trackingEvents.push({
      code: dto.statusCode.toUpperCase(),
      message: dto.message,
      at: new Date(),
      location: dto.location,
    });

    // Mirror real logistics: terminal statuses update booking state lightly
    const code = dto.statusCode.toUpperCase();
    if (code === 'DELIVERED' && booking.status === 'CONFIRMED') {
      // keep CONFIRMED; timeline shows delivered
    }
    if (code === 'RTO' || code === 'LOST') {
      booking.failureReason = dto.message;
    }

    await booking.save();
    return {
      accepted: true,
      referenceId: booking.referenceId,
      awbNumber: booking.awbNumber,
      events: booking.trackingEvents,
    };
  }

  async simulateProgress(awbNumber: string) {
    const steps = [
      { statusCode: 'PICKED_UP', message: 'Shipment picked up from origin', location: 'Origin hub' },
      { statusCode: 'IN_TRANSIT', message: 'In transit to destination hub', location: 'Linehaul' },
      { statusCode: 'OUT_FOR_DELIVERY', message: 'Out for delivery', location: 'Destination city' },
      { statusCode: 'DELIVERED', message: 'Delivered to consignee', location: 'Drop address' },
    ];
    const results: Awaited<ReturnType<TrackingService['applyWebhook']>>[] = [];
    for (const step of steps) {
      results.push(await this.applyWebhook({ awbNumber, ...step }));
    }
    return { awbNumber, simulatedEvents: results.length, latest: results[results.length - 1] };
  }
}
