import { Injectable, inject } from '@angular/core';
import { I18nService } from '../i18n/i18n.service';

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly i18n = inject(I18nService);
  private readonly siteOrigin = 'https://nusq.app';

  sync(): void {
    const locale = this.i18n.getLocale();
    const url = this.abs('');
    const title = this.i18n.t('pageTitle');
    const description = this.i18n.t('metaDescription');
    const keywords = this.i18n.t('metaKeywords');
    const image = this.abs('assets/og-image.jpg');

    document.title = title;
    this.setMeta('name', 'description', description);
    this.setMeta('name', 'keywords', keywords);
    this.setMeta(
      'name',
      'robots',
      'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    this.setMeta('name', 'googlebot', 'index, follow');
    this.setMeta('name', 'author', locale === 'en' ? 'nusq' : 'نُسق');
    const resolvedTheme =
      document.documentElement.getAttribute('data-theme') === 'dark'
        ? 'dark'
        : 'light';
    this.setMeta(
      'name',
      'theme-color',
      resolvedTheme === 'dark' ? '#121a18' : '#0c6e5f'
    );
    this.setMeta('name', 'color-scheme', 'light dark');
    this.setMeta('name', 'application-name', locale === 'en' ? 'nusq' : 'نُسق');
    this.setMeta(
      'name',
      'apple-mobile-web-app-title',
      locale === 'en' ? 'nusq' : 'نُسق'
    );
    this.setMeta('name', 'format-detection', 'telephone=no');

    this.setMeta('property', 'og:type', 'website');
    this.setMeta('property', 'og:site_name', locale === 'en' ? 'nusq' : 'نُسق');
    this.setMeta('property', 'og:locale', locale === 'en' ? 'en_US' : 'ar_AR');
    this.setMeta(
      'property',
      'og:locale:alternate',
      locale === 'en' ? 'ar_AR' : 'en_US'
    );
    this.setMeta('property', 'og:url', url);
    this.setMeta('property', 'og:title', title);
    this.setMeta('property', 'og:description', description);
    this.setMeta('property', 'og:image', image);
    this.setMeta('property', 'og:image:alt', this.i18n.t('ogImageAlt'));
    this.setMeta('property', 'og:image:type', 'image/jpeg');
    this.setMeta('property', 'og:image:width', '1536');
    this.setMeta('property', 'og:image:height', '1024');

    this.setMeta('name', 'twitter:card', 'summary_large_image');
    this.setMeta('name', 'twitter:title', title);
    this.setMeta('name', 'twitter:description', description);
    this.setMeta('name', 'twitter:image', image);
    this.setMeta('name', 'twitter:image:alt', this.i18n.t('ogImageAlt'));

    this.setLink('canonical', url);
    this.setLink('alternate', `${url}?lang=ar`, { hreflang: 'ar' });
    this.setLink('alternate', `${url}?lang=en`, { hreflang: 'en' });
    this.setLink('alternate', url, { hreflang: 'x-default' });

    this.syncJsonLd();
  }

  private origin(): string {
    try {
      if (location.protocol.startsWith('http')) {
        return `${location.origin}${location.pathname.replace(/\/[^/]*$/, '/')}`;
      }
    } catch {
      /* ignore */
    }
    return `${this.siteOrigin}/`;
  }

  private abs(path: string): string {
    const base = this.origin();
    if (!path) return base;
    if (/^https?:\/\//i.test(path)) return path;
    return new URL(path.replace(/^\//, ''), base).href;
  }

  private setMeta(attr: string, key: string, value: string): void {
    if (!value) return;
    let el = document.head.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', value);
  }

  private setLink(
    rel: string,
    href: string,
    extra: { hreflang?: string } = {}
  ): void {
    const hreflangSelector = extra.hreflang
      ? `[hreflang="${extra.hreflang}"]`
      : '';
    let el = document.head.querySelector(
      `link[rel="${rel}"]${hreflangSelector}`
    );
    if (!el) {
      el = document.createElement('link');
      el.setAttribute('rel', rel);
      if (extra.hreflang) el.setAttribute('hreflang', extra.hreflang);
      document.head.appendChild(el);
    }
    el.setAttribute('href', href);
  }

  private faqEntities() {
    const locale = this.i18n.getLocale();
    const items =
      locale === 'en'
        ? [
          {
            q: 'What does nusq do?',
            a: 'nusq fixes LTR/RTL text direction for mixed Arabic and English content, isolates code and URLs, and renders Markdown the way AI agents write it.',
          },
          {
            q: 'Is nusq a translator?',
            a: 'No. It does not translate. It repairs bidirectional direction, Unicode marks, and formatting preview only.',
          },
          {
            q: 'How do I fix jumbled Arabic text in WhatsApp or Word?',
            a: 'Paste the text, choose RTL, enable mixed-run isolation, optionally add RLM marks, then copy or save the result.',
          },
          {
            q: 'Does my text leave the browser?',
            a: 'No. Conversion runs locally in your browser. Nothing is uploaded to a server.',
          },
        ]
        : [
          {
            q: 'إيه وظيفة نُسق؟',
            a: 'نُسق يصلح اتجاه النص LTR/RTL للمحتوى المختلط عربي/إنجليزي، يعزل الكود والروابط، ويعرض Markdown  ',
          },
          {
            q: 'هل نُسق أداة ترجمة؟',
            a: 'لا. لا يترجم النص. دوره إصلاح الاتجاه وعلامات اليونيكود ومعاينة التنسيق فقط.',
          },
          {
            q: 'كيف أصلّح النص العربي الملبّك في واتساب أو وورد؟',
            a: 'الصق النص، اختر RTL، فعّل عزل المقاطع المختلطة، وأضف علامة RLM عند الحاجة، ثم انسخ أو احفظ الناتج.',
          },
          {
            q: 'هل النص بيخرج من المتصفح؟',
            a: 'لا. التحويل يتم محليًا داخل متصفحك بدون رفع لأي سيرفر.',
          },
        ];

    return items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    }));
  }

  private buildGraph() {
    const locale = this.i18n.getLocale();
    const url = this.abs('');
    const name = locale === 'en' ? 'nusq' : 'نُسق';
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${url}#website`,
          url,
          name,
          inLanguage: locale === 'en' ? 'en' : 'ar',
          potentialAction: {
            '@type': 'Action',
            name:
              locale === 'en' ? 'Convert text direction' : 'تحويل اتجاه النص',
            target: url,
          },
        },
        {
          '@type': 'WebApplication',
          '@id': `${url}#app`,
          name,
          url,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Any',
          browserRequirements: 'Requires JavaScript',
          inLanguage: ['ar', 'en'],
          isAccessibleForFree: true,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          description: this.i18n.t('metaDescription'),
          image: this.abs('assets/og-image.jpg'),
          featureList: this.i18n.t('seoFeatureList'),
        },
        {
          '@type': 'FAQPage',
          '@id': `${url}#faq`,
          mainEntity: this.faqEntities(),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name,
              item: url,
            },
          ],
        },
      ],
    };
  }

  private syncJsonLd(): void {
    let el = document.getElementById('seo-jsonld');
    if (!el) {
      el = document.createElement('script');
      el.setAttribute('type', 'application/ld+json');
      el.id = 'seo-jsonld';
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(this.buildGraph());
  }
}
