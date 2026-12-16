import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { LoginDto, RegisterDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.users.findByEmail(dto.email);
    if (existing) throw new ConflictException('Email already registered');

    const user = await this.users.create(dto);
    return this.tokenResponse(user);
  }

  async login(dto: LoginDto) {
    const user = await this.users.findByEmail(dto.email);
    if (!user || !(await this.users.validatePassword(user, dto.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.tokenResponse(user);
  }

  private tokenResponse(user: { _id: any; email: string; name: string }) {
    const payload = { sub: String(user._id), email: user.email };
    return {
      accessToken: this.jwt.sign(payload),
      user: { id: String(user._id), email: user.email, name: user.name },
    };
  }
}
