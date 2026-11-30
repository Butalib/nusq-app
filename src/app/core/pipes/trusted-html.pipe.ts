import { Pipe, PipeTransform, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/**
 * Trusts HTML produced by MarkdownService only (local escaped renderer).
 * Do not pass arbitrary user HTML through this pipe.
 */
@Pipe({ name: 'trustedHtml', standalone: false })
export class TrustedHtmlPipe implements PipeTransform {
  private readonly sanitizer = inject(DomSanitizer);

  transform(value: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(value ?? '');
  }
}
