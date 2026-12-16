import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsersService } from './users/users.service';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly users: UsersService,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit() {
    await this.ensureDemoUser();
  }

  async ensureDemoUser() {
    const enabled = this.config.get('SEED_DEMO_USER') !== 'false';
    if (!enabled) return;

    const email = 'demo@shipflow.dev';
    const existing = await this.users.findByEmail(email);
    if (existing) {
      this.logger.log('Demo user already present');
      return;
    }

    await this.users.create({
      name: 'ShipFlow Demo',
      email,
      password: 'ShipFlow@123',
    });
    this.logger.log('Seeded demo user demo@shipflow.dev / ShipFlow@123');
  }
}
