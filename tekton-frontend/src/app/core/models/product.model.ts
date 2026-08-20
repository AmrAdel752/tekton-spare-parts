import { Brand } from './brand.model';
import { Category } from './category.model';
import { ProductImage } from './product-image.model';
import { ProductSpecification } from './product-specification.model';

export interface Product {
  id: number;
  name: string;
  nameAr: string;
  productNumber: string;
  slug: string;
  description: string;
  descriptionAr: string;
  categoryId: number | null;
  category: Category | null;
  brandId: number | null;
  brand: Brand | null;
  carModel: string;
  isFeatured: boolean;
  isOnOffer: boolean;
  viewCount: number;
  createdAt: string;
  images: ProductImage[];
  specifications: ProductSpecification[];
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
