import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Product } from './product.entity';
import { Merchant } from './merchant.entity';

@Entity('price_records')
@Index(['productId', 'merchantId', 'scrapedAt'])
export class PriceRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  price: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  originalPrice: number;

  @Column({ length: 10, default: 'TRY' })
  currency: string;

  @Column({ default: true })
  inStock: boolean;

  @Column({ length: 1000, nullable: true })
  productUrl: string;

  @ManyToOne(() => Product, (product) => product.prices, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'product_id' })
  productId: string;

  @ManyToOne(() => Merchant, (merchant) => merchant.prices, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'merchant_id' })
  merchant: Merchant;

  @Column({ name: 'merchant_id' })
  merchantId: string;

  @Column({ type: 'timestamp' })
  @Index()
  scrapedAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
