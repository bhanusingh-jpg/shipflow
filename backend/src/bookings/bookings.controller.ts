import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateBookingDto } from './booking.dto';
import { BookingsService } from './bookings.service';

@ApiTags('bookings')
@ApiBearerAuth()
@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateBookingDto) {
    return this.bookings.create(req.user.userId, dto);
  }

  @Get()
  list(@Req() req: any) {
    return this.bookings.list(req.user.userId);
  }

  @Get(':id')
  get(@Req() req: any, @Param('id') id: string) {
    return this.bookings.getForUser(req.user.userId, id);
  }

  @Get(':id/label')
  label(@Req() req: any, @Param('id') id: string) {
    return this.bookings.getLabel(req.user.userId, id);
  }

  @Post(':id/cancel')
  cancel(@Req() req: any, @Param('id') id: string) {
    return this.bookings.cancel(req.user.userId, id);
  }

  @Post(':id/retry')
  retry(@Req() req: any, @Param('id') id: string) {
    return this.bookings.retry(req.user.userId, id);
  }
}
