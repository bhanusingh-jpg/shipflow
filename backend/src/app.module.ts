import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PartnersModule } from './partners/partners.module';
import { BookingsModule } from './bookings/bookings.module';
import { OrchestrationModule } from './orchestration/orchestration.module';
import { RatesModule } from './rates/rates.module';
import { TrackingModule } from './tracking/tracking.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { HealthController } from './health.controller';
import { SeedService } from './seed.service';
import { resolveMongoUri } from './mongo';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => ({
        uri: await resolveMongoUri(config.get<string>('MONGODB_URI')),
      }),
    }),
    UsersModule,
    AuthModule,
    PartnersModule,
    RatesModule,
    OrchestrationModule,
    BookingsModule,
    TrackingModule,
    AnalyticsModule,
  ],
  controllers: [HealthController],
  providers: [SeedService],
})
export class AppModule {}
