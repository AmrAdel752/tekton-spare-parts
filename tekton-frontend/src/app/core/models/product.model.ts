import { ProductImage } from './product-image.model';
import { ProductSpecification } from './product-specification.model';

export interface Product {
  id: number;
  name: string;
  productNumber: string;
  description: string;
  category: string;
  carModel: string;
  isFeatured: boolean;
  isOnOffer: boolean;
  createdAt: string;
  images: ProductImage[];
  specifications: ProductSpecification[];
}
