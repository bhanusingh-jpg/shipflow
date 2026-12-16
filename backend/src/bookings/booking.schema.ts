import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { PartnerCode } from '../partners/partner.types';

export type BookingStatus =
  | 'PENDING'
  | 'ORCHESTRATING'
  | 'CONFIRMED'
  | 'FAILED'
  | 'CANCELLED';

export type WorkflowStepName =
  | 'VALIDATE'
  | 'CREATE_WITH_PARTNER'
  | 'GENERATE_LABEL'
  | 'REGISTER_TRACKING';

export type WorkflowStepStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'SKIPPED';

@Schema({ _id: false })
export class AddressEmbedded {
  @Prop({ required: true }) name: string;
  @Prop({ required: true }) phone: string;
  @Prop({ required: true }) line1: string;
  @Prop({ required: true }) city: string;
  @Prop({ required: true }) state: string;
  @Prop({ required: true }) pincode: string;
}

@Schema({ _id: false })
export class WorkflowStep {
  @Prop({ required: true }) name: WorkflowStepName;
  @Prop({ required: true, default: 'PENDING' }) status: WorkflowStepStatus;
  @Prop() message?: string;
  @Prop() startedAt?: Date;
  @Prop() finishedAt?: Date;
}

@Schema({ _id: false })
export class TrackingEvent {
  @Prop({ required: true }) code: string;
  @Prop({ required: true }) message: string;
  @Prop({ required: true }) at: Date;
  @Prop() location?: string;
}

@Schema({ timestamps: true })
export class Booking {
  @Prop({ required: true, index: true })
  userId: string;

  @Prop({ required: true, unique: true })
  referenceId: string;

  @Prop({ required: true })
  partnerCode: PartnerCode;

  @Prop({ required: true, default: 'PENDING' })
  status: BookingStatus;

  @Prop({ type: Object, required: true })
  pickup: AddressEmbedded;

  @Prop({ type: Object, required: true })
  drop: AddressEmbedded;

  @Prop({ required: true })
  weightKg: number;

  @Prop()
  lengthCm?: number;

  @Prop()
  widthCm?: number;

  @Prop()
  heightCm?: number;

  @Prop({ required: true, default: 1 })
  pieces: number;

  @Prop({ required: true, default: 'PREPAID' })
  paymentMode: 'PREPAID' | 'COD';

  @Prop()
  codAmount?: number;

  @Prop({ required: true })
  goodsValue: number;

  @Prop({ required: true, default: 'SURFACE' })
  serviceType: string;

  @Prop()
  awbNumber?: string;

  @Prop()
  partnerReference?: string;

  @Prop({ type: Object })
  label?: Record<string, unknown>;

  @Prop({ type: [Object], default: [] })
  workflowSteps: WorkflowStep[];

  @Prop({ type: [Object], default: [] })
  trackingEvents: TrackingEvent[];

  @Prop({ type: Object })
  quote?: {
    partnerCode: string;
    chargeableWeightKg: number;
    basicFreight: number;
    fuelSurcharge: number;
    codFee: number;
    remoteAreaSurcharge: number;
    gst: number;
    grandTotal: number;
    etaDays: number;
    fromZone: string;
    toZone: string;
  };

  @Prop()
  failureReason?: string;
}

export type BookingDocument = Booking & Document;
export const BookingSchema = SchemaFactory.createForClass(Booking);
BookingSchema.index({ userId: 1, createdAt: -1 });
