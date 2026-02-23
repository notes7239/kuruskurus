import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { PriceRecord } from '../../database/entities/price-record.entity';

@Injectable()
export class PriceService {
  constructor(
    @InjectRepository(PriceRecord)
    private readonly priceRepo: Repository<PriceRecord>,
  ) {}

  async getLatestPrices(productId: string) {
    const subQuery = this.priceRepo
      .createQueryBuilder('pr')
      .select('MAX(pr.scrapedAt)', 'maxDate')
      .addSelect('pr.merchant_id', 'merchantId')
      .where('pr.product_id = :productId')
      .groupBy('pr.merchant_id');

    const latestPrices = await this.priceRepo
      .createQueryBuilder('price')
      .innerJoin(
        `(${subQuery.getQuery()})`,
        'latest',
        'price.merchant_id = latest."merchantId" AND price.scrapedAt = latest."maxDate"',
      )
      .leftJoinAndSelect('price.merchant', 'merchant')
      .where('price.product_id = :productId', { productId })
      .orderBy('price.price', 'ASC')
      .getMany();

    return latestPrices;
  }

  async getPriceHistory(productId: string, days = 30) {
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);

    return this.priceRepo.find({
      where: {
        productId,
        scrapedAt: Between(fromDate, new Date()),
      },
      relations: ['merchant'],
      order: { scrapedAt: 'ASC' },
    });
  }

  async getPriceStats(productId: string) {
    const stats = await this.priceRepo
      .createQueryBuilder('price')
      .select([
        'MIN(price.price) as "min"',
        'MAX(price.price) as "max"',
        'AVG(price.price) as "avg"',
        'COUNT(DISTINCT price.merchant_id) as "count"',
      ])
      .where('price.product_id = :productId', { productId })
      .andWhere('price.scrapedAt >= NOW() - INTERVAL \'30 days\'')
      .getRawOne();

    return stats;
  }
}
