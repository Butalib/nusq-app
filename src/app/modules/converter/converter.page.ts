import { Component, OnInit, inject } from '@angular/core';
import { ActionSheetController, ToastController } from '@ionic/angular/lazy';
import { addIcons } from 'ionicons';
import {
  moonOutline,
  sunnyOutline,
  phonePortraitOutline,
  trashOutline,
} from 'ionicons/icons';
import { BidiService } from '../../core/sevice/bidi.service';
import {
  ConvertMode,
  ConvertTarget,
  MarkKey,
} from '../../core/modals/bidi.types';
import { MarkdownService } from '../../core/sevice/markdown.service';
import { I18nService } from '../../core/sevice/i18n/i18n.service';
import { TranslationKey } from '../../core/sevice/i18n/i18n.types';
import { SeoService } from '../../core/sevice/seo/seo.service';
import {
  ThemePreference,
  ThemeService,
} from '../../core/sevice/theme/theme.service';

const STORAGE_KEY = 'nusq-direction-tool-v2';

@Component({
  selector: 'app-converter',
  templateUrl: 'converter.page.html',
  styleUrls: ['converter.page.scss'],
  standalone: false,
})
export class ConverterPage implements OnInit {
  private readonly bidi = inject(BidiService);
  private readonly markdown = inject(MarkdownService);
  private readonly i18n = inject(I18nService);
  private readonly seo = inject(SeoService);
  private readonly theme = inject(ThemeService);
  private readonly toastController = inject(ToastController);
  private readonly actionSheetController = inject(ActionSheetController);

  inputText = '';
  outputText = '';
  previewHtml = '';
  mode: ConvertMode = 'auto';
  target: ConvertTarget = 'rtl';
  marks: MarkKey = 'none';
  perLine = false;
  isolateMixed = true;
  view: 'preview' | 'raw' = 'preview';
  outputDirection: 'ltr' | 'rtl' = 'rtl';
  inputDirection: 'ltr' | 'rtl' | 'auto' = 'rtl';
  footerYear = new Date().getFullYear();

  stats = {
    ltr: 0,
    rtl: 0,
    neutral: 0,
    total: 0,
    detected: 'neutral' as string,
  };

  readonly markKeys = this.bidi.preferredMarkKeys;

  readonly faqKeys: { q: TranslationKey; a: TranslationKey }[] = [
    { q: 'seoFaq1Q', a: 'seoFaq1A' },
    { q: 'seoFaq2Q', a: 'seoFaq2A' },
    { q: 'seoFaq3Q', a: 'seoFaq3A' },
    { q: 'seoFaq4Q', a: 'seoFaq4A' },
  ];

  readonly featureKeys: { title: TranslationKey; body: TranslationKey }[] = [
    { title: 'seoFeat1Title', body: 'seoFeat1Body' },
    { title: 'seoFeat2Title', body: 'seoFeat2Body' },
    { title: 'seoFeat3Title', body: 'seoFeat3Body' },
    { title: 'seoFeat4Title', body: 'seoFeat4Body' },
  ];

  t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  markLabel(key: MarkKey): string {
    if (key === 'none') return this.t('markNone');
    return this.bidi.marks[key]?.label || key;
  }

  formatNumber(value: number): string {
    return new Intl.NumberFormat(
      this.i18n.getLocale() === 'ar' ? 'ar' : 'en-US'
    ).format(value);
  }

  get themeIcon(): string {
    return this.theme.getResolved() === 'dark' ? 'sunny-outline' : 'moon-outline';
  }

  constructor() {
    addIcons({
      trashOutline,
      moonOutline,
      sunnyOutline,
      phonePortraitOutline,
    });
  }

  ngOnInit(): void {
    this.restore();
    this.i18n.setLocale(this.i18n.getLocale());
    this.seo.sync();
    this.syncLangQuery();
    this.refresh();
  }

  onInputChange(): void {
    this.refresh();
  }

  setMode(value: ConvertMode | string | number | undefined): void {
    if (value !== 'auto' && value !== 'force-reverse') return;
    this.mode = value;
    this.refresh();
  }

  setTarget(value: ConvertTarget | string | number | undefined): void {
    if (value !== 'ltr' && value !== 'rtl' && value !== 'auto') return;
    this.target = value;
    this.refresh();
  }

  setView(value: 'preview' | 'raw' | string | number | undefined): void {
    if (value !== 'preview' && value !== 'raw') return;
    this.view = value;
    this.persist();
  }

  onMarksChange(): void {
    this.refresh();
  }

  onToggleChange(): void {
    this.refresh();
  }

  toggleLocale(): void {
    this.i18n.toggleLocale();
    this.seo.sync();
    this.syncLangQuery();
    this.refresh();
  }

  async openThemeSheet(): Promise<void> {
    const current = this.theme.getPreference();
    const sheet = await this.actionSheetController.create({
      header: this.t('themeSheetTitle'),
      buttons: [
        {
          text: this.t('themeSystem'),
          icon: 'phone-portrait-outline',
          role: current === 'system' ? 'selected' : undefined,
          handler: () => this.setTheme('system'),
        },
        {
          text: this.t('themeLight'),
          icon: 'sunny-outline',
          role: current === 'light' ? 'selected' : undefined,
          handler: () => this.setTheme('light'),
        },
        {
          text: this.t('themeDark'),
          icon: 'moon-outline',
          role: current === 'dark' ? 'selected' : undefined,
          handler: () => this.setTheme('dark'),
        },
        {
          text: this.t('themeCancel'),
          role: 'cancel',
        },
      ],
    });
    await sheet.present();
  }

  private setTheme(pref: ThemePreference): void {
    this.theme.setPreference(pref);
    this.seo.sync();
    this.persist();
  }

  async clearAll(): Promise<void> {
    this.inputText = '';
    this.refresh();
    await this.showToast(this.t('toastCleared'));
  }

  async copyOutput(): Promise<void> {
    if (!this.outputText) {
      await this.showToast(this.t('toastEmptyCopy'));
      return;
    }
    try {
      await navigator.clipboard.writeText(this.outputText);
      await this.showToast(this.t('toastCopied'));
    } catch {
      await this.showToast(this.t('toastCopied'));
    }
  }

  async saveFile(): Promise<void> {
    if (!this.outputText) {
      await this.showToast(this.t('toastEmptySave'));
      return;
    }
    const looksMd = /#{1,6}\s|\*\*|```|^\s*[-*]\s/m.test(this.outputText);
    const ext = looksMd ? 'md' : 'txt';
    const blob = new Blob([this.outputText], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const stamp = new Date()
      .toISOString()
      .slice(0, 19)
      .replace(/[:T]/g, '-');
    anchor.href = url;
    anchor.download = `nusq-${stamp}.${ext}`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    await this.showToast(this.t('toastSaved'));
  }

  async swapPanels(): Promise<void> {
    this.inputText = this.bidi.stripMarks(this.outputText);
    this.refresh();
    await this.showToast(this.t('toastSwapped'));
  }

  private refresh(): void {
    const result = this.bidi.convert(this.inputText, {
      mode: this.mode,
      target: this.target,
      marks: this.marks,
      perLine: this.perLine,
      isolateMixed: this.isolateMixed,
    });

    this.outputText = result.output;
    this.outputDirection = result.direction;
    this.stats = result.stats;
    this.inputDirection =
      this.target === 'auto'
        ? this.bidi.resolveDirection('auto', this.inputText)
        : this.target;

    const previewDir = this.target === 'auto' ? 'auto' : result.direction;
    this.previewHtml = !result.previewSource.trim()
      ? `<p class="md-empty">${this.t('previewEmpty')}</p>`
      : this.markdown.render(
        result.previewSource,
        previewDir,
        this.t('previewEmpty')
      );
    this.persist();
  }

  private persist(): void {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          input: this.inputText,
          mode: this.mode,
          target: this.target,
          marks: this.marks,
          perLine: this.perLine,
          isolateMixed: this.isolateMixed,
          view: this.view,
          locale: this.i18n.getLocale(),
          theme: this.theme.getPreference(),
        })
      );
    } catch {
      /* ignore quota */
    }
  }

  private restore(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (typeof data.input === 'string') this.inputText = data.input;
        if (data.mode === 'auto' || data.mode === 'force-reverse') {
          this.mode = data.mode;
        }
        if (data.target === 'ltr' || data.target === 'rtl' || data.target === 'auto') {
          this.target = data.target;
        }
        if (typeof data.marks === 'string') this.marks = data.marks as MarkKey;
        if (typeof data.perLine === 'boolean') this.perLine = data.perLine;
        if (typeof data.isolateMixed === 'boolean') {
          this.isolateMixed = data.isolateMixed;
        }
        if (data.view === 'preview' || data.view === 'raw') this.view = data.view;
        if (data.locale === 'en' || data.locale === 'ar') {
          this.i18n.setLocale(data.locale);
        }
      }
    } catch {
      /* ignore */
    }

    const queryLocale = this.localeFromQuery();
    if (queryLocale) this.i18n.setLocale(queryLocale);
  }

  private localeFromQuery(): 'ar' | 'en' | null {
    try {
      const lang = new URLSearchParams(location.search).get('lang');
      if (lang === 'en' || lang === 'ar') return lang;
    } catch {
      /* ignore */
    }
    return null;
  }

  private syncLangQuery(): void {
    try {
      const url = new URL(location.href);
      url.searchParams.set('lang', this.i18n.getLocale());
      history.replaceState(null, '', url);
    } catch {
      /* ignore */
    }
  }

  private async showToast(message: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 1800,
      position: 'bottom',
      color: 'dark',
    });
    await toast.present();
  }
}
