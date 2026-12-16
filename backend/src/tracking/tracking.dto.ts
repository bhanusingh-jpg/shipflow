import { IsOptional, IsString, MinLength } from 'class-validator';

export class TrackingWebhookDto {
  @IsString() @MinLength(4) awbNumber: string;
  @IsString() @MinLength(2) statusCode: string;
  @IsString() @MinLength(2) message: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() partnerCode?: string;
}
