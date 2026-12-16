import { IsIn, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { PartnerCode } from '../partners/partner.types';

export class QuoteDto {
  @IsString() @MinLength(6) fromPincode: string;
  @IsString() @MinLength(6) toPincode: string;
  @IsString() @MinLength(2) fromState: string;
  @IsString() @MinLength(2) toState: string;
  @IsNumber() @Min(0.1) weightKg: number;
  @IsOptional() @IsNumber() @Min(1) lengthCm?: number;
  @IsOptional() @IsNumber() @Min(1) widthCm?: number;
  @IsOptional() @IsNumber() @Min(1) heightCm?: number;
  @IsIn(['PREPAID', 'COD']) paymentMode: 'PREPAID' | 'COD';
  @IsOptional() @IsNumber() @Min(0) codAmount?: number;
  @IsOptional() @IsIn(['SWIFTSHIP', 'METROEXPRESS', 'LOCALHAUL']) partnerCode?: PartnerCode;
}

export class ServiceabilityDto {
  @IsIn(['SWIFTSHIP', 'METROEXPRESS', 'LOCALHAUL']) partnerCode: PartnerCode;
  @IsString() @MinLength(6) toPincode: string;
  @IsString() @MinLength(2) fromState: string;
  @IsString() @MinLength(2) toState: string;
}
