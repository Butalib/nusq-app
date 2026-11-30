import { Injectable } from '@angular/core';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'nusq-direction-tool-v2';
const THEME_VALUES = new Set<ThemePreference>(['system', 'light', 'dark']);

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private preference: ThemePreference = 'system';
  private mediaQuery: MediaQueryList | null = null;
  private readonly onSystemChange = () => {
    if (this.preference === 'system') this.apply();
  };

  init(): void {
    this.preference = this.readStoredPreference() ?? 'system';
    this.bindSystemListener();
    this.apply();
  }

  getPreference(): ThemePreference {
    return this.preference;
  }

  getResolved(): ResolvedTheme {
    return this.resolve(this.preference);
  }

  setPreference(pref: ThemePreference): void {
    if (!THEME_VALUES.has(pref)) return;
    this.preference = pref;
    this.apply();
    this.writeStoredPreference(pref);
  }

  private resolve(pref: ThemePreference): ResolvedTheme {
    if (pref === 'dark') return 'dark';
    if (pref === 'light') return 'light';
    return this.systemPrefersDark() ? 'dark' : 'light';
  }

  private apply(): void {
    const resolved = this.resolve(this.preference);
    const root = document.documentElement;
    root.classList.toggle('ion-palette-dark', resolved === 'dark');
    root.setAttribute('data-theme', resolved);
    root.setAttribute('data-theme-pref', this.preference);

    this.setMeta('theme-color', resolved === 'dark' ? '#121a18' : '#0c6e5f');
    this.setMeta('color-scheme', 'light dark');
  }

  private systemPrefersDark(): boolean {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  private bindSystemListener(): void {
    this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    if (typeof this.mediaQuery.addEventListener === 'function') {
      this.mediaQuery.addEventListener('change', this.onSystemChange);
    } else if (typeof this.mediaQuery.addListener === 'function') {
      this.mediaQuery.addListener(this.onSystemChange);
    }
  }

  private readStoredPreference(): ThemePreference | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (THEME_VALUES.has(data?.theme)) return data.theme as ThemePreference;
    } catch {
      /* ignore */
    }
    return null;
  }

  private writeStoredPreference(theme: ThemePreference): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const data = raw ? JSON.parse(raw) : {};
      data.theme = theme;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* ignore quota */
    }
  }

  private setMeta(name: string, content: string): void {
    let el = document.head.querySelector(`meta[name="${name}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute('name', name);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  }
}
