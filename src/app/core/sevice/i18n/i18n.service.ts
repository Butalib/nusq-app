import { Injectable, signal } from '@angular/core';
import { DICTIONARIES } from './dictionaries';
import { AppLocale, TranslationKey } from './i18n.types';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly localeSignal = signal<AppLocale>('ar');

  readonly locale = this.localeSignal.asReadonly();

  t(key: TranslationKey): string {
    const current = this.localeSignal();
    return DICTIONARIES[current][key] ?? DICTIONARIES.ar[key] ?? key;
  }

  getLocale(): AppLocale {
    return this.localeSignal();
  }

  setLocale(next: AppLocale): AppLocale {
    this.localeSignal.set(next === 'en' ? 'en' : 'ar');
    this.applyDocumentLocale();
    return this.localeSignal();
  }

  toggleLocale(): AppLocale {
    return this.setLocale(this.localeSignal() === 'ar' ? 'en' : 'ar');
  }

  applyDocumentLocale(): void {
    const locale = this.localeSignal();
    const html = document.documentElement;
    // Keep chrome layout RTL like vanilla; locale only swaps UI copy.
    html.lang = locale;
    html.dir = 'rtl';
    html.setAttribute('data-locale', locale);
    document.title = this.t('pageTitle');
  }
}
