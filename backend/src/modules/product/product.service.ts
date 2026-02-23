import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { Product } from '../../database/entities/product.entity';

type FilterOptions = {
  sort?: string;
  minPrice?: number;
  maxPrice?: number;
};

function buildOrder(sort?: string): Record<string, 'ASC' | 'DESC'> {
  switch (sort) {
    case 'price_asc':
      return { minPrice: 'ASC' };
    case 'price_desc':
      return { minPrice: 'DESC' };
    case 'newest':
      return { createdAt: 'DESC' };
    default:
      return { updatedAt: 'DESC' };
  }
}

function buildPriceWhere(options: FilterOptions): FindOptionsWhere<Product> {
  const where: FindOptionsWhere<Product> = {};
  if (options.minPrice && options.maxPrice) {
    where.minPrice = Between(options.minPrice, options.maxPrice);
  } else if (options.minPrice) {
    where.minPrice = MoreThanOrEqual(options.minPrice);
  } else if (options.maxPrice) {
    where.minPrice = LessThanOrEqual(options.maxPrice);
  }
  return where;
}

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async findAll(page = 1, limit = 20, options: FilterOptions = {}) {
    const [items, total] = await this.productRepo.findAndCount({
      relations: ['category'],
      where: { isActive: true, ...buildPriceWhere(options) },
      order: buildOrder(options.sort),
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findBySlug(slug: string) {
    const product = await this.productRepo.findOne({
      where: { slug, isActive: true },
      relations: ['category', 'prices', 'prices.merchant'],
    });

    if (!product) {
      throw new NotFoundException(`Product with slug "${slug}" not found`);
    }

    return product;
  }

  async findById(id: string) {
    const product = await this.productRepo.findOne({
      where: { id, isActive: true },
      relations: ['category'],
    });

    if (!product) {
      throw new NotFoundException(`Product with id "${id}" not found`);
    }

    return product;
  }

  async findByCategory(categoryId: string, page = 1, limit = 20, options: FilterOptions = {}) {
    const [items, total] = await this.productRepo.findAndCount({
      where: { categoryId, isActive: true, ...buildPriceWhere(options) },
      order: buildOrder(options.sort),
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }
}
