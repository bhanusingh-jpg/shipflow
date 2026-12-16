import { Injectable, NotFoundException } from '@nestjs/common';
import { LocalHaulAdapter } from './adapters/localhaul.adapter';
import { MetroExpressAdapter } from './adapters/metroexpress.adapter';
import { SwiftShipAdapter } from './adapters/swiftship.adapter';
import { NetworkPartner, PartnerCode, PartnerInfo } from './partner.types';

@Injectable()
export class PartnerFactoryService {
  private readonly byCode = new Map<PartnerCode, NetworkPartner>();

  constructor(
    swift: SwiftShipAdapter,
    metro: MetroExpressAdapter,
    local: LocalHaulAdapter,
  ) {
    this.byCode.set(swift.code, swift);
    this.byCode.set(metro.code, metro);
    this.byCode.set(local.code, local);
  }

  list(): PartnerInfo[] {
    return [...this.byCode.values()].map((p) => p.getInfo());
  }

  get(code: PartnerCode): NetworkPartner {
    const partner = this.byCode.get(code);
    if (!partner) {
      throw new NotFoundException(`Unknown partner: ${code}`);
    }
    return partner;
  }
}
