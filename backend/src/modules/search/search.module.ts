import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ElasticsearchModule } from '@nestjs/elasticsearch';
import { Product } from '../../database/entities/product.entity';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product]),
    ElasticsearchModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const username = config.get<string>('elasticsearch.username');
        const password = config.get<string>('elasticsearch.password');
        return {
          node: config.get<string>('elasticsearch.node') ?? 'http://localhost:9200',
          ...(username ? { auth: { username, password: password ?? '' } } : {}),
        };
      },
    }),
  ],
  controllers: [SearchController],
  providers: [SearchService],
  exports: [SearchService],
})
export class SearchModule {}
