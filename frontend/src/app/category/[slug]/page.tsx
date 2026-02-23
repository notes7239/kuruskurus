import { CategoryDetail } from '@/components/category/category-detail';

type Props = {
  params: { slug: string };
};

export default function CategoryPage({ params }: Props) {
  return <CategoryDetail slug={params.slug} />;
}
