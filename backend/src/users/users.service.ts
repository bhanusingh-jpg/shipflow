import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument } from './user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  async create(input: { name: string; email: string; password: string }) {
    const passwordHash = await bcrypt.hash(input.password, 10);
    return this.userModel.create({
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash,
    });
  }

  findByEmail(email: string) {
    return this.userModel.findOne({ email: email.toLowerCase() }).exec();
  }

  findById(id: string) {
    return this.userModel.findById(id).exec();
  }

  async validatePassword(user: UserDocument, password: string) {
    return bcrypt.compare(password, user.passwordHash);
  }
}
