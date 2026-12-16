import { Type } from 'class-transformer';
import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { PartnerCode } from '../partners/partner.types';

class AddressDto {
  @IsString() @MinLength(2) name: string;
  @IsString() @MinLength(8) phone: string;
  @IsString() @MinLength(3) line1: string;
  @IsString() @MinLength(2) city: string;
  @IsString() @MinLength(2) state: string;
  @IsString() @MinLength(6) pincode: string;
}

export class CreateBookingDto {
  @IsIn(['SWIFTSHIP', 'METROEXPRESS', 'LOCALHAUL'])
  partnerCode: PartnerCode;

  @ValidateNested()
  @Type(() => AddressDto)
  pickup: AddressDto;

  @ValidateNested()
  @Type(() => AddressDto)
  drop: AddressDto;

  @IsNumber()
  @Min(0.1)
  weightKg: number;

  @IsNumber()
  @Min(1)
  pieces: number;

  @IsIn(['PREPAID', 'COD'])
  paymentMode: 'PREPAID' | 'COD';

  @IsOptional()
  @IsNumber()
  @Min(0)
  codAmount?: number;

  @IsNumber()
  @Min(1)
  goodsValue: number;

  @IsString()
  serviceType: string;
}
