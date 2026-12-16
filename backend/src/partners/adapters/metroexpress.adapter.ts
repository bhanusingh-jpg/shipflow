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

/** Mock express courier — pin-code sensitive (demo failure mode) */
@Injectable()
export class MetroExpressAdapter implements NetworkPartner {
  readonly code = 'METROEXPRESS' as const;

  private readonly blockedPins = new Set(['000000', '111111']);

  getInfo(): PartnerInfo {
    return {
      code: this.code,
      name: 'MetroExpress',
      description: 'Metro express mock courier (pin-code serviceability)',
      supportsCod: false,
    };
  }

  async createShipment(req: PartnerCreateRequest): Promise<PartnerCreateResult> {
    await delay(150);
    if (req.paymentMode === 'COD') {
      return {
        success: false,
        errorCode: 'COD_NOT_SUPPORTED',
        errorMessage: 'MetroExpress does not support COD',
      };
    }
    if (this.blockedPins.has(req.drop.pincode)) {
      return {
        success: false,
        errorCode: 'PIN_NOT_SERVICEABLE',
        errorMessage: `MetroExpress does not service pincode ${req.drop.pincode}`,
      };
    }
    const awb = `MX${Date.now().toString().slice(-10)}`;
    return { success: true, awbNumber: awb, partnerReference: uuid() };
  }

  async cancelShipment(awbNumber: string): Promise<PartnerCancelResult> {
    await delay(80);
    if (!awbNumber.startsWith('MX')) {
      return { success: false, errorMessage: 'AWB not found at MetroExpress' };
    }
    return { success: true };
  }

  async getLabel(awbNumber: string, meta: PartnerCreateRequest): Promise<PartnerLabelResult> {
    return {
      success: true,
      labelFormat: 'JSON',
      label: {
        carrier: 'MetroExpress',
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
