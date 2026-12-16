import { Injectable } from '@nestjs/common';
import { PartnerCode } from '../partners/partner.types';
import { PartnerFactoryService } from '../partners/partner-factory.service';

export interface QuoteRequest {
  fromPincode: string;
  toPincode: string;
  fromState: string;
  toState: string;
  weightKg: number;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
  paymentMode: 'PREPAID' | 'COD';
  codAmount?: number;
  partnerCode?: PartnerCode;
}

export interface PartnerQuote {
  partnerCode: PartnerCode;
  partnerName: string;
  serviceable: boolean;
  message?: string;
  fromZone: string;
  toZone: string;
  actualWeightKg: number;
  volumetricWeightKg: number;
  chargeableWeightKg: number;
  basicFreight: number;
  fuelSurcharge: number;
  codFee: number;
  remoteAreaSurcharge: number;
  gst: number;
  grandTotal: number;
  currency: 'INR';
  etaDays: number;
}

/** Zone-based rate cards inspired by logistics PTL pricing (portfolio mock data). */
@Injectable()
export class RatesService {
  private readonly ratePerKg: Record<PartnerCode, number> = {
    SWIFTSHIP: 18,
    METROEXPRESS: 28,
    LOCALHAUL: 12,
  };

  private readonly minFreight: Record<PartnerCode, number> = {
    SWIFTSHIP: 120,
    METROEXPRESS: 180,
    LOCALHAUL: 80,
  };

  private readonly fuelPct: Record<PartnerCode, number> = {
    SWIFTSHIP: 0.12,
    METROEXPRESS: 0.15,
    LOCALHAUL: 0.08,
  };

  private readonly remotePins = new Set(['000000', '111111', '999999']);

  constructor(private readonly partners: PartnerFactoryService) {}

  zoneForPin(pincode: string): string {
    const prefix = Number(String(pincode).slice(0, 2));
    if (prefix >= 10 && prefix <= 29) return 'N';
    if (prefix >= 30 && prefix <= 49) return 'W';
    if (prefix >= 50 && prefix <= 69) return 'S';
    if (prefix >= 70 && prefix <= 89) return 'E';
    return 'C';
  }

  serviceability(partnerCode: PartnerCode, toPincode: string, fromState: string, toState: string) {
    if (this.remotePins.has(toPincode)) {
      return { serviceable: false, message: `Pincode ${toPincode} not serviceable` };
    }
    if (partnerCode === 'LOCALHAUL' && fromState.toLowerCase() !== toState.toLowerCase()) {
      return { serviceable: false, message: 'LocalHaul is same-state only' };
    }
    if (partnerCode === 'METROEXPRESS' && this.zoneForPin(toPincode) === 'C') {
      return { serviceable: false, message: 'MetroExpress does not cover central zone pins' };
    }
    return { serviceable: true as const };
  }

  quoteOne(req: QuoteRequest, partnerCode: PartnerCode): PartnerQuote {
    const info = this.partners.get(partnerCode).getInfo();
    const fromZone = this.zoneForPin(req.fromPincode);
    const toZone = this.zoneForPin(req.toPincode);
    const svc = this.serviceability(partnerCode, req.toPincode, req.fromState, req.toState);

    const L = req.lengthCm || 30;
    const W = req.widthCm || 20;
    const H = req.heightCm || 10;
    const volumetric = Number(((L * W * H) / 5000).toFixed(2));
    const actual = Number(req.weightKg);
    const chargeable = Math.max(actual, volumetric, 1);

    if (!svc.serviceable) {
      return {
        partnerCode,
        partnerName: info.name,
        serviceable: false,
        message: svc.message,
        fromZone,
        toZone,
        actualWeightKg: actual,
        volumetricWeightKg: volumetric,
        chargeableWeightKg: chargeable,
        basicFreight: 0,
        fuelSurcharge: 0,
        codFee: 0,
        remoteAreaSurcharge: 0,
        gst: 0,
        grandTotal: 0,
        currency: 'INR',
        etaDays: 0,
      };
    }

    if (req.paymentMode === 'COD' && !info.supportsCod) {
      return {
        partnerCode,
        partnerName: info.name,
        serviceable: false,
        message: `${info.name} does not support COD`,
        fromZone,
        toZone,
        actualWeightKg: actual,
        volumetricWeightKg: volumetric,
        chargeableWeightKg: chargeable,
        basicFreight: 0,
        fuelSurcharge: 0,
        codFee: 0,
        remoteAreaSurcharge: 0,
        gst: 0,
        grandTotal: 0,
        currency: 'INR',
        etaDays: 0,
      };
    }

    const laneMultiplier = fromZone === toZone ? 1 : 1.35;
    let basic = chargeable * this.ratePerKg[partnerCode] * laneMultiplier;
    basic = Math.max(basic, this.minFreight[partnerCode]);
    basic = Number(basic.toFixed(2));

    const fuelSurcharge = Number((basic * this.fuelPct[partnerCode]).toFixed(2));
    const codFee =
      req.paymentMode === 'COD'
        ? Number(Math.max(40, (req.codAmount || 0) * 0.015).toFixed(2))
        : 0;
    const remoteAreaSurcharge = toZone === 'E' ? 50 : 0;
    const taxable = basic + fuelSurcharge + codFee + remoteAreaSurcharge;
    const gst = Number((taxable * 0.18).toFixed(2));
    const grandTotal = Number((taxable + gst).toFixed(2));
    const etaDays = fromZone === toZone ? (partnerCode === 'METROEXPRESS' ? 1 : 2) : partnerCode === 'METROEXPRESS' ? 2 : 4;

    return {
      partnerCode,
      partnerName: info.name,
      serviceable: true,
      fromZone,
      toZone,
      actualWeightKg: actual,
      volumetricWeightKg: volumetric,
      chargeableWeightKg: chargeable,
      basicFreight: basic,
      fuelSurcharge,
      codFee,
      remoteAreaSurcharge,
      gst,
      grandTotal,
      currency: 'INR',
      etaDays,
    };
  }

  quoteAll(req: QuoteRequest): PartnerQuote[] {
    const codes: PartnerCode[] = req.partnerCode
      ? [req.partnerCode]
      : ['SWIFTSHIP', 'METROEXPRESS', 'LOCALHAUL'];
    return codes
      .map((c) => this.quoteOne(req, c))
      .sort((a, b) => {
        if (a.serviceable !== b.serviceable) return a.serviceable ? -1 : 1;
        return a.grandTotal - b.grandTotal;
      });
  }

  recommend(req: QuoteRequest): PartnerQuote | null {
    return this.quoteAll(req).find((q) => q.serviceable) || null;
  }
}
