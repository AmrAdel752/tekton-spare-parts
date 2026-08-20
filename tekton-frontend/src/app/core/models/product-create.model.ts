export interface ProductCreate {
  name: string;
  nameAr: string;
  productNumber: string;
  description: string;
  descriptionAr: string;
  categoryId: number | null;
  brandId: number | null;
  carModel: string;
  isFeatured: boolean;
  isOnOffer: boolean;
}
