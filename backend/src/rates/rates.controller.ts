import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { QuoteDto, ServiceabilityDto } from './rates.dto';
import { RatesService } from './rates.service';

@ApiTags('rates')
@ApiBearerAuth()
@Controller('rates')
@UseGuards(JwtAuthGuard)
export class RatesController {
  constructor(private readonly rates: RatesService) {}

  @Post('quote')
  quote(@Body() dto: QuoteDto) {
    const quotes = this.rates.quoteAll(dto);
    const recommended = quotes.find((q) => q.serviceable) || null;
    return { quotes, recommended };
  }

  @Post('serviceability')
  serviceability(@Body() dto: ServiceabilityDto) {
    return {
      partnerCode: dto.partnerCode,
      ...this.rates.serviceability(dto.partnerCode, dto.toPincode, dto.fromState, dto.toState),
    };
  }
}
