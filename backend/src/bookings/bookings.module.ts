import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { OrchestrationModule } from '../orchestration/orchestration.module';
import { PartnersModule } from '../partners/partners.module';
import { RatesModule } from '../rates/rates.module';
import { Booking, BookingSchema } from './booking.schema';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Booking.name, schema: BookingSchema }]),
    OrchestrationModule,
    PartnersModule,
    RatesModule,
  ],
  controllers: [BookingsController],
  providers: [BookingsService],
})
export class BookingsModule {}
