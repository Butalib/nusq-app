import { Injectable } from '@angular/core';
import {
  BidiStats,
  ConvertOptions,
  ConvertResult,
  ConvertTarget,
  MarkDefinition,
  MarkKey,
  TextDirection,
} from '../modals/bidi.types';

const MARKS: Record<MarkKey, MarkDefinition> = {
  none: { open: '', close: '', label: 'بدون علامات' },
  lrm: { open: '\u200E', close: '', label: 'LRM' },
  rlm: { open: '\u200F', close: '', label: 'RLM' },
  lre: { open: '\u202A', close: '\u202C', label: 'LRE … PDF' },
  rle: { open: '\u202B', close: '\u202C', label: 'RLE … PDF' },
  lro: { open: '\u202D', close: '\u202C', label: 'LRO … PDF' },
  rlo: { open: '\u202E', close: '\u202C', label: 'RLO … PDF' },
  lri: { open: '\u2066', close: '\u2069', label: 'LRI … PDI' },
  rli: { open: '\u2067', close: '\u2069', label: 'RLI … PDI' },
  fsi: { open: '\u2068', close: '\u2069', label: 'FSI … PDI' },
};

const STRIP_MARKS = /[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;
const LTR_CHAR = /[A-Za-z\u00C0-\u024F\u1E00-\u1EFF0-9]/;
const RTL_CHAR =
  /[\u0590-\u05FF\u0600-\u06FF\u0700-\u074F\u0750-\u077F\u08A0-\u08FF\uFB1D-\uFB4F\uFB50-\uFDFF\uFE70-\uFEFF]/;
const LTR_RE = new RegExp(LTR_CHAR.source, 'g');
const RTL_RE = new RegExp(RTL_CHAR.source, 'g');

@Injectable({ providedIn: 'root' })
export class BidiService {
  readonly marks = MARKS;

  readonly preferredMarkKeys: MarkKey[] = [
    'none',
    'rlm',
    'lrm',
    'rle',
    'lre',
    'rli',
    'lri',
    'fsi',
    'rlo',
    'lro',
  ];

  stripMarks(text: string): string {
    return String(text ?? '').replace(STRIP_MARKS, '');
  }

  analyze(text: string): BidiStats {
    const clean = this.stripMarks(text);
    const ltr = (clean.match(LTR_RE) || []).length;
    const rtl = (clean.match(RTL_RE) || []).length;
    const total = [...clean].length;
    const neutral = Math.max(0, total - ltr - rtl);
    let detected: TextDirection = 'neutral';
    if (rtl > ltr) detected = 'rtl';
    else if (ltr > rtl) detected = 'ltr';
    else if (rtl > 0) detected = 'rtl';
    else if (ltr > 0) detected = 'ltr';
    return { ltr, rtl, neutral, total, detected };
  }

  firstStrongDirection(text: string): TextDirection {
    for (const ch of this.stripMarks(text)) {
      if (RTL_CHAR.test(ch)) return 'rtl';
      if (LTR_CHAR.test(ch)) return 'ltr';
    }
    return 'neutral';
  }

  resolveDirection(target: ConvertTarget, text: string): 'ltr' | 'rtl' {
    if (target === 'ltr' || target === 'rtl') return target;
    const first = this.firstStrongDirection(text);
    if (first !== 'neutral') return first;
    const detected = this.analyze(text).detected;
    return detected === 'neutral' ? 'ltr' : detected;
  }

  convert(input: string, options: ConvertOptions): ConvertResult {
    const cleaned = this.stripMarks(String(input ?? ''));
    const stats = this.analyze(cleaned);
    const direction = this.resolveDirection(options.target, cleaned);

    let body = cleaned;
    if (options.mode === 'force-reverse') {
      body = this.reverseEachLine(body);
    }

    const previewSource = body;
    let forCopy = body;
    if (options.isolateMixed) {
      forCopy = this.isolateMixedRuns(forCopy, direction);
    }

    return {
      output: this.wrapMarks(forCopy, options.marks, options.perLine),
      direction,
      stats,
      previewSource,
    };
  }

  private reverseEachLine(text: string): string {
    return text
      .split('\n')
      .map((line) => [...line].reverse().join(''))
      .join('\n');
  }

  private wrapMarks(text: string, markKey: MarkKey, perLine: boolean): string {
    const mark = this.marks[markKey] || this.marks.none;
    if (!mark.open && !mark.close) return text;

    if (perLine) {
      return text
        .split('\n')
        .map((line) => (line.trim() ? `${mark.open}${line}${mark.close}` : line))
        .join('\n');
    }
    return `${mark.open}${text}${mark.close}`;
  }

  private isolateMixedRuns(text: string, baseDir: 'ltr' | 'rtl'): string {
    if (!text) return text;
    const isolateLtr = baseDir === 'rtl';
    const open = isolateLtr ? '\u2066' : '\u2067';
    const close = '\u2069';

    const fences: string[] = [];
    let protectedText = text.replace(/```[\s\S]*?```/g, (match) => {
      fences.push(match);
      return `\u0000FENCE${fences.length - 1}\u0000`;
    });

    const inlines: string[] = [];
    protectedText = protectedText.replace(/`[^`\n]+`/g, (match) => {
      inlines.push(match);
      return `\u0000INLINE${inlines.length - 1}\u0000`;
    });

    const lines = protectedText.split('\n').map((line) => {
      if (/^\s{0,3}(#{1,6}\s|[-*+]\s|\d+[.)]\s|>\s|---+$|\*\*\*+$)/.test(line)) {
        return line.replace(/\u0000INLINE(\d+)\u0000/g, (_, index) => {
          return `\u2066${inlines[Number(index)]}\u2069`;
        });
      }

      const runRe = isolateLtr
        ? /[A-Za-z][A-Za-z0-9 ._/\-:#@+?=|&%*]*/
        : /[\u0590-\u08FF\uFB1D-\uFEFF]+(?:\s+[\u0590-\u08FF\uFB1D-\uFEFF]+)*/;

      let next = line.replace(runRe, (run) => {
        if (run.trim().length < 2) return run;
        return `${open}${run}${close}`;
      });

      next = next.replace(/\u0000INLINE(\d+)\u0000/g, (_, index) => {
        return `\u2066${inlines[Number(index)]}\u2069`;
      });
      return next;
    });

    return lines
      .join('\n')
      .replace(/\u0000FENCE(\d+)\u0000/g, (_, index) => fences[Number(index)]);
  }
}
