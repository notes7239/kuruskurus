import { ProductDetail } from '@/components/product/product-detail';

type Props = {
  params: { slug: string };
};

export default function ProductPage({ params }: Props) {
  return <ProductDetail slug={params.slug} />;
}
