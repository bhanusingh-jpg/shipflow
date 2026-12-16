import { Module } from '@nestjs/common';
import { LocalHaulAdapter } from './adapters/localhaul.adapter';
import { MetroExpressAdapter } from './adapters/metroexpress.adapter';
import { SwiftShipAdapter } from './adapters/swiftship.adapter';
import { PartnerFactoryService } from './partner-factory.service';
import { PartnersController } from './partners.controller';

@Module({
  controllers: [PartnersController],
  providers: [SwiftShipAdapter, MetroExpressAdapter, LocalHaulAdapter, PartnerFactoryService],
  exports: [PartnerFactoryService],
})
export class PartnersModule {}
