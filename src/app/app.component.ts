import { Component, inject } from '@angular/core';
import { ThemeService } from './core/sevice/theme/theme.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  private readonly theme = inject(ThemeService);

  constructor() {
    this.theme.init();
  }
}
