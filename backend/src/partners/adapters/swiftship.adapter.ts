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

/** Mock national surface courier — simulates auth + product rules */
@Injectable()
export class SwiftShipAdapter implements NetworkPartner {
  readonly code = 'SWIFTSHIP' as const;

  getInfo(): PartnerInfo {
    return {
      code: this.code,
      name: 'SwiftShip',
      description: 'National surface / express mock courier',
      supportsCod: true,
    };
  }

  async createShipment(req: PartnerCreateRequest): Promise<PartnerCreateResult> {
    await delay(120);
    if (req.weightKg > 50) {
      return {
        success: false,
        errorCode: 'WEIGHT_LIMIT',
        errorMessage: 'SwiftShip rejects shipments over 50 kg',
      };
    }
    if (req.paymentMode === 'COD' && (req.codAmount || 0) > 25000) {
      return {
        success: false,
        errorCode: 'COD_LIMIT',
        errorMessage: 'SwiftShip COD limit is ₹25,000',
      };
    }
    const awb = `SS${Date.now().toString().slice(-10)}`;
    return { success: true, awbNumber: awb, partnerReference: uuid() };
  }

  async cancelShipment(awbNumber: string): Promise<PartnerCancelResult> {
    await delay(80);
    if (!awbNumber.startsWith('SS')) {
      return { success: false, errorMessage: 'AWB not found at SwiftShip' };
    }
    return { success: true };
  }

  async getLabel(awbNumber: string, meta: PartnerCreateRequest): Promise<PartnerLabelResult> {
    return {
      success: true,
      labelFormat: 'JSON',
      label: {
        carrier: 'SwiftShip',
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
