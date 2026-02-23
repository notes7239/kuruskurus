import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Merchant } from '../../database/entities/merchant.entity';

@Injectable()
export class MerchantService {
  constructor(
    @InjectRepository(Merchant)
    private readonly merchantRepo: Repository<Merchant>,
  ) {}

  async findAll() {
    return this.merchantRepo.find({
      where: { isActive: true },
      order: { rating: 'DESC', name: 'ASC' },
    });
  }

  async findBySlug(slug: string) {
    const merchant = await this.merchantRepo.findOne({
      where: { slug, isActive: true },
    });

    if (!merchant) {
      throw new NotFoundException(`Merchant "${slug}" not found`);
    }

    return merchant;
  }
}
