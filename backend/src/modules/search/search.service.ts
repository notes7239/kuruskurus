import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ElasticsearchService } from '@nestjs/elasticsearch';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../../database/entities/product.entity';
import { PRODUCT_INDEX, productIndexSettings } from './indices/product.index';

type SearchFilterOptions = {
  sort?: string;
  minPrice?: number;
  maxPrice?: number;
};

@Injectable()
export class SearchService implements OnModuleInit {
  private readonly logger = new Logger(SearchService.name);
  private esAvailable = false;

  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    private readonly esService: ElasticsearchService,
  ) {}

  async onModuleInit() {
    try {
      await this.esService.ping();
      this.esAvailable = true;
      this.logger.log('Elasticsearch connection established');
      await this.ensureIndex();
    } catch {
      this.esAvailable = false;
      this.logger.warn('Elasticsearch unavailable — falling back to PostgreSQL');
    }
  }

  private async ensureIndex() {
    const exists = await this.esService.indices.exists({ index: PRODUCT_INDEX });
    if (!exists) {
      await this.esService.indices.create({
        index: PRODUCT_INDEX,
        ...productIndexSettings,
      });
      this.logger.log(`Index "${PRODUCT_INDEX}" created`);
    }
  }

  async indexProduct(product: Product) {
    if (!this.esAvailable) return;

    try {
      await this.esService.index({
        index: PRODUCT_INDEX,
        id: product.id,
        document: {
          name: product.name,
          brand: product.brand,
          description: product.description,
          slug: product.slug,
          categoryId: product.categoryId,
          categoryName: product.category?.name ?? null,
          minPrice: product.minPrice,
          maxPrice: product.maxPrice,
          merchantCount: product.merchantCount,
          isActive: product.isActive,
          imageUrl: product.imageUrl,
          updatedAt: product.updatedAt,
        },
      });
    } catch (error) {
      this.logger.error(`Failed to index product ${product.id}`, error);
    }
  }

  async removeProduct(productId: string) {
    if (!this.esAvailable) return;

    try {
      await this.esService.delete({ index: PRODUCT_INDEX, id: productId });
    } catch (error) {
      this.logger.error(`Failed to remove product ${productId} from index`, error);
    }
  }

  async syncAllProducts(): Promise<{ indexed: number }> {
    const products = await this.productRepo.find({
      relations: ['category'],
    });

    if (!this.esAvailable || products.length === 0) {
      return { indexed: 0 };
    }

    const operations = products.flatMap((product) => [
      { index: { _index: PRODUCT_INDEX, _id: product.id } },
      {
        name: product.name,
        brand: product.brand,
        description: product.description,
        slug: product.slug,
        categoryId: product.categoryId,
        categoryName: product.category?.name ?? null,
        minPrice: product.minPrice,
        maxPrice: product.maxPrice,
        merchantCount: product.merchantCount,
        isActive: product.isActive,
        imageUrl: product.imageUrl,
        updatedAt: product.updatedAt,
      },
    ]);

    const result = await this.esService.bulk({ operations, refresh: true });

    const errorCount = result.items.filter((item: any) => item.index?.error).length;
    if (errorCount > 0) {
      this.logger.warn(`Bulk index completed with ${errorCount} errors`);
    }

    const indexed = products.length - errorCount;
    this.logger.log(`Synced ${indexed} products to Elasticsearch`);
    return { indexed };
  }

  async search(query: string, page = 1, limit = 20, categoryId?: string, options: SearchFilterOptions = {}) {
    if (!this.esAvailable) {
      return this.searchFromDb(query, page, limit, categoryId, options);
    }

    try {
      const must: any[] = [];
      const filter: any[] = [{ term: { isActive: true } }];

      if (query) {
        must.push({
          multi_match: {
            query,
            fields: ['name^3', 'brand^2', 'description', 'categoryName'],
            type: 'best_fields',
            fuzziness: 'AUTO',
          },
        });
      }

      if (categoryId) {
        filter.push({ term: { categoryId } });
      }

      // Price range filters
      const priceRange: Record<string, number> = {};
      if (options.minPrice) priceRange.gte = options.minPrice;
      if (options.maxPrice) priceRange.lte = options.maxPrice;
      if (Object.keys(priceRange).length > 0) {
        filter.push({ range: { minPrice: priceRange } });
      }

      const from = (page - 1) * limit;

      // Build sort
      const esSort: any[] = [];
      switch (options.sort) {
        case 'price_asc':
          esSort.push({ minPrice: { order: 'asc' as const } });
          break;
        case 'price_desc':
          esSort.push({ minPrice: { order: 'desc' as const } });
          break;
        case 'newest':
          esSort.push({ updatedAt: { order: 'desc' as const } });
          break;
        case 'relevance':
        default:
          if (query) esSort.push({ _score: { order: 'desc' as const } });
          esSort.push({ merchantCount: { order: 'desc' as const } });
          esSort.push({ updatedAt: { order: 'desc' as const } });
          break;
      }

      const result: any = await this.esService.search({
        index: PRODUCT_INDEX,
        query: {
          bool: {
            must: must.length > 0 ? must : [{ match_all: {} }],
            filter,
          },
        },
        sort: esSort,
        from,
        size: limit,
      });

      const hits = result.hits;
      const total = typeof hits.total === 'number' ? hits.total : hits.total.value;

      const items = hits.hits.map((hit: any) => ({
        id: hit._id,
        ...hit._source,
        _score: hit._score,
      }));

      return {
        items,
        meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
      };
    } catch (error) {
      this.logger.error('Elasticsearch search failed, falling back to DB', error);
      return this.searchFromDb(query, page, limit, categoryId, options);
    }
  }

  async suggest(query: string, limit = 10) {
    if (!query || query.length < 2) return [];

    if (!this.esAvailable) {
      return this.suggestFromDb(query, limit);
    }

    try {
      const result: any = await this.esService.search({
        index: PRODUCT_INDEX,
        query: {
          bool: {
            must: {
              match: {
                'name.autocomplete': {
                  query,
                },
              },
            },
            filter: { term: { isActive: true } },
          },
        },
        _source: ['name', 'slug', 'minPrice'],
        size: limit,
        sort: [{ merchantCount: { order: 'desc' as const } }],
      });

      return result.hits.hits.map((hit: any) => ({
        id: hit._id,
        name: hit._source.name,
        slug: hit._source.slug,
        minPrice: hit._source.minPrice,
      }));
    } catch (error) {
      this.logger.error('Elasticsearch suggest failed, falling back to DB', error);
      return this.suggestFromDb(query, limit);
    }
  }

  private async searchFromDb(query: string, page = 1, limit = 20, categoryId?: string, options: SearchFilterOptions = {}) {
    const qb = this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .where('product.isActive = :isActive', { isActive: true });

    if (query) {
      qb.andWhere(
        '(product.name ILIKE :query OR product.brand ILIKE :query)',
        { query: `%${query}%` },
      );
    }

    if (categoryId) {
      qb.andWhere('product.categoryId = :categoryId', { categoryId });
    }

    // Price range filters
    if (options.minPrice && options.maxPrice) {
      qb.andWhere('product.minPrice BETWEEN :minP AND :maxP', { minP: options.minPrice, maxP: options.maxPrice });
    } else if (options.minPrice) {
      qb.andWhere('product.minPrice >= :minP', { minP: options.minPrice });
    } else if (options.maxPrice) {
      qb.andWhere('product.minPrice <= :maxP', { maxP: options.maxPrice });
    }

    // Sorting
    switch (options.sort) {
      case 'price_asc':
        qb.orderBy('product.minPrice', 'ASC');
        break;
      case 'price_desc':
        qb.orderBy('product.minPrice', 'DESC');
        break;
      case 'newest':
        qb.orderBy('product.createdAt', 'DESC');
        break;
      case 'relevance':
      default:
        qb.orderBy('product.merchantCount', 'DESC')
          .addOrderBy('product.updatedAt', 'DESC');
        break;
    }

    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();

    return {
      items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  private async suggestFromDb(query: string, limit = 10) {
    return this.productRepo
      .createQueryBuilder('product')
      .select(['product.id', 'product.name', 'product.slug', 'product.minPrice'])
      .where('product.isActive = :isActive', { isActive: true })
      .andWhere('product.name ILIKE :query', { query: `%${query}%` })
      .orderBy('product.merchantCount', 'DESC')
      .limit(limit)
      .getMany();
  }
}
