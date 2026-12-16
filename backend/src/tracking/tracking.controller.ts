import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TrackingWebhookDto } from './tracking.dto';
import { TrackingService } from './tracking.service';

@ApiTags('tracking')
@Controller('tracking')
export class TrackingController {
  constructor(private readonly tracking: TrackingService) {}

  /** Public partner webhook — mimics carrier → platform status callbacks */
  @Post('webhook')
  webhook(@Body() dto: TrackingWebhookDto) {
    return this.tracking.applyWebhook(dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('simulate/:awbNumber')
  simulate(@Param('awbNumber') awbNumber: string) {
    return this.tracking.simulateProgress(awbNumber);
  }
}
