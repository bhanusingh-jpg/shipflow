import { Injectable } from '@nestjs/common';
import { v4 as uuid } from 'uuid';
import {
  NetworkPartner,
  PartnerCancelResult,
  PartnerCreateRequest,
  PartnerCreateResult,
  PartnerInfo,
  PartnerLabelResult,
} from '../partner.types';

/** Mock hyperlocal / regional courier */
@Injectable()
export class LocalHaulAdapter implements NetworkPartner {
  readonly code = 'LOCALHAUL' as const;

  getInfo(): PartnerInfo {
    return {
      code: this.code,
      name: 'LocalHaul',
      description: 'Regional / hyperlocal mock courier',
      supportsCod: true,
    };
  }

  async createShipment(req: PartnerCreateRequest): Promise<PartnerCreateResult> {
    await delay(90);
    if (req.pickup.state.toLowerCase() !== req.drop.state.toLowerCase()) {
      return {
        success: false,
        errorCode: 'INTERSTATE_BLOCKED',
        errorMessage: 'LocalHaul only supports same-state shipments',
      };
    }
    const awb = `LH${Date.now().toString().slice(-10)}`;
    return { success: true, awbNumber: awb, partnerReference: uuid() };
  }

  async cancelShipment(awbNumber: string): Promise<PartnerCancelResult> {
    await delay(60);
    if (!awbNumber.startsWith('LH')) {
      return { success: false, errorMessage: 'AWB not found at LocalHaul' };
    }
    return { success: true };
  }

  async getLabel(awbNumber: string, meta: PartnerCreateRequest): Promise<PartnerLabelResult> {
    return {
      success: true,
      labelFormat: 'JSON',
      label: {
        carrier: 'LocalHaul',
        awbNumber,
        barcode: awbNumber,
        from: meta.pickup,
        to: meta.drop,
        weightKg: meta.weightKg,
        service: meta.serviceType,
      },
    };
  }
}

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
