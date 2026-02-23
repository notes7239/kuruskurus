import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MerchantService } from './merchant.service';

@ApiTags('merchants')
@Controller('merchants')
export class MerchantController {
  constructor(private readonly merchantService: MerchantService) {}

  @Get()
  @ApiOperation({ summary: 'List all merchants' })
  findAll() {
    return this.merchantService.findAll();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get merchant by slug' })
  findBySlug(@Param('slug') slug: string) {
    return this.merchantService.findBySlug(slug);
  }
}
