import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PartnerFactoryService } from './partner-factory.service';

@Controller('partners')
@UseGuards(JwtAuthGuard)
export class PartnersController {
  constructor(private readonly factory: PartnerFactoryService) {}

  @Get()
  list() {
    return this.factory.list();
  }
}
