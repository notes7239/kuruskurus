import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { PriceService } from './price.service';

@ApiTags('prices')
@Controller('prices')
export class PriceController {
  constructor(private readonly priceService: PriceService) {}

  @Get(':productId/latest')
  @ApiOperation({ summary: 'Get latest prices for a product across all merchants' })
  getLatestPrices(@Param('productId') productId: string) {
    return this.priceService.getLatestPrices(productId);
  }

  @Get(':productId/history')
  @ApiOperation({ summary: 'Get price history for a product' })
  @ApiQuery({ name: 'days', required: false, type: Number })
  getPriceHistory(
    @Param('productId') productId: string,
    @Query('days') days?: number,
  ) {
    return this.priceService.getPriceHistory(productId, days || 30);
  }

  @Get(':productId/stats')
  @ApiOperation({ summary: 'Get price statistics for a product' })
  getPriceStats(@Param('productId') productId: string) {
    return this.priceService.getPriceStats(productId);
  }
}
