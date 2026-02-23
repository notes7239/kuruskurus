import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { createHash } from 'crypto';
import { User } from '../../database/entities/user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async create(name: string, email: string, password: string) {
    const existing = await this.userRepo.findOne({ where: { email } });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const user = this.userRepo.create({
      name,
      email,
      passwordHash: this.hashPassword(password),
    });

    return this.userRepo.save(user);
  }

  async validateUser(email: string, password: string) {
    const user = await this.userRepo.findOne({ where: { email, isActive: true } });
    if (!user) return null;

    const hash = this.hashPassword(password);
    if (user.passwordHash !== hash) return null;

    return user;
  }

  async findById(id: string) {
    return this.userRepo.findOne({ where: { id, isActive: true } });
  }

  // TODO: Replace with bcrypt in production
  private hashPassword(password: string): string {
    return createHash('sha256').update(password).digest('hex');
  }
}
