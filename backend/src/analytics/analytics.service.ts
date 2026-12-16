import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Booking, BookingDocument } from '../bookings/booking.schema';

@Injectable()
export class AnalyticsService {
  constructor(@InjectModel(Booking.name) private readonly bookingModel: Model<BookingDocument>) {}

  async dashboard(userId: string) {
    const rows = await this.bookingModel.find({ userId }).lean().exec();
    const byStatus: Record<string, number> = {};
    const byPartner: Record<string, number> = {};
    let confirmed = 0;
    let failed = 0;
    let cancelled = 0;
    let totalFreight = 0;

    for (const b of rows) {
      byStatus[b.status] = (byStatus[b.status] || 0) + 1;
      byPartner[b.partnerCode] = (byPartner[b.partnerCode] || 0) + 1;
      if (b.status === 'CONFIRMED') confirmed += 1;
      if (b.status === 'FAILED') failed += 1;
      if (b.status === 'CANCELLED') cancelled += 1;
      if (b.quote?.grandTotal) totalFreight += b.quote.grandTotal;
    }

    const successRate =
      confirmed + failed === 0 ? 0 : Number(((confirmed / (confirmed + failed)) * 100).toFixed(1));

    return {
      totalBookings: rows.length,
      confirmed,
      failed,
      cancelled,
      successRatePct: successRate,
      totalQuotedFreightInr: Number(totalFreight.toFixed(2)),
      byStatus,
      byPartner,
      recent: rows
        .sort((a: any, b: any) => +new Date(b.createdAt) - +new Date(a.createdAt))
        .slice(0, 5)
        .map((b) => ({
          id: String(b._id),
          referenceId: b.referenceId,
          status: b.status,
          partnerCode: b.partnerCode,
          awbNumber: b.awbNumber,
          grandTotal: b.quote?.grandTotal,
        })),
    };
  }
}
