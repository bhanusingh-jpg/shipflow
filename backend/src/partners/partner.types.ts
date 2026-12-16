export type PartnerCode = 'SWIFTSHIP' | 'METROEXPRESS' | 'LOCALHAUL';

export interface PartnerInfo {
  code: PartnerCode;
  name: string;
  description: string;
  supportsCod: boolean;
}

export interface PartnerCreateRequest {
  referenceId: string;
  pickup: AddressPayload;
  drop: AddressPayload;
  weightKg: number;
  pieces: number;
  paymentMode: 'PREPAID' | 'COD';
  codAmount?: number;
  goodsValue: number;
  serviceType: string;
}

export interface AddressPayload {
  name: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

export interface PartnerCreateResult {
  success: boolean;
  awbNumber?: string;
  partnerReference?: string;
  errorCode?: string;
  errorMessage?: string;
}

export interface PartnerCancelResult {
  success: boolean;
  errorMessage?: string;
}

export interface PartnerLabelResult {
  success: boolean;
  labelFormat: 'JSON';
  label: Record<string, unknown>;
  errorMessage?: string;
}

export interface NetworkPartner {
  readonly code: PartnerCode;
  getInfo(): PartnerInfo;
  createShipment(req: PartnerCreateRequest): Promise<PartnerCreateResult>;
  cancelShipment(awbNumber: string): Promise<PartnerCancelResult>;
  getLabel(awbNumber: string, meta: PartnerCreateRequest): Promise<PartnerLabelResult>;
}
