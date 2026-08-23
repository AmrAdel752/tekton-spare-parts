import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss',
})
export class AboutComponent {
  protected readonly stats = [
    { value: '2,500+', key: 'about.statLabelParts' },
    { value: '10+', key: 'about.statLabelBrands' },
    { value: '12', key: 'about.statLabelYears' },
    { value: '800+', key: 'about.statLabelWorkshops' },
  ];

  protected readonly values = [
    { key: 'value1', icon: 'shield' as const },
    { key: 'value2', icon: 'wrench' as const },
    { key: 'value3', icon: 'truck' as const },
    { key: 'value4', icon: 'headset' as const },
  ];
}
