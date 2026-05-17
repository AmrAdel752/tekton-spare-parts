import { Component } from '@angular/core';

interface BrandItem {
  name: string;
  logo: string;
}

@Component({
  selector: 'app-brand-carousel',
  standalone: true,
  templateUrl: './brand-carousel.component.html',
  styleUrl: './brand-carousel.component.scss',
})
export class BrandCarouselComponent {
  readonly brands: BrandItem[] = [
    { name: 'BOSCH', logo: 'assets/images/brands/bosch.svg' },
    { name: 'Mitsubishi', logo: 'assets/images/brands/mitsubishi.svg' },
    { name: 'INA', logo: 'assets/images/brands/ina.svg' },
    { name: 'Litens', logo: 'assets/images/brands/litens.svg' },
    { name: 'DENSO', logo: 'assets/images/brands/denso.svg' },
    { name: 'SEG', logo: 'assets/images/brands/seg.svg' },
    { name: 'Valeo', logo: 'assets/images/brands/valeo.svg' },
    { name: 'Mahle', logo: 'assets/images/brands/mahle.svg' },
    { name: 'Delco REMY', logo: 'assets/images/brands/delco-remy.svg' },
    { name: 'Hitachi', logo: 'assets/images/brands/hitachi.svg' },
  ];

  readonly loopedBrands: BrandItem[] = [...this.brands, ...this.brands];
}
