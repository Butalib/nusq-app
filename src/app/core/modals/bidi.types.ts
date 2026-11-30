export type TextDirection = 'ltr' | 'rtl' | 'neutral';

export type ConvertMode = 'auto' | 'force-reverse';

export type ConvertTarget = 'ltr' | 'rtl' | 'auto';

export type MarkKey =
  | 'none'
  | 'lrm'
  | 'rlm'
  | 'lre'
  | 'rle'
  | 'lro'
  | 'rlo'
  | 'lri'
  | 'rli'
  | 'fsi';

export interface MarkDefinition {
  open: string;
  close: string;
  label: string;
}

export interface BidiStats {
  ltr: number;
  rtl: number;
  neutral: number;
  total: number;
  detected: TextDirection;
}

export interface ConvertOptions {
  mode: ConvertMode;
  target: ConvertTarget;
  marks: MarkKey;
  perLine: boolean;
  isolateMixed: boolean;
}

export interface ConvertResult {
  output: string;
  direction: 'ltr' | 'rtl';
  stats: BidiStats;
  previewSource: string;
}
