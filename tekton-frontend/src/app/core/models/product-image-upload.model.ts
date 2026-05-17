import { ProductImageType } from '../enums/product-image-type.enum';

export interface ProductImageUpload {
  file: File;
  imageType: ProductImageType;
}
