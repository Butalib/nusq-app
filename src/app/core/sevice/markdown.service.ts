import { Injectable, inject } from '@angular/core';
import { BidiService } from './bidi.service';

@Injectable({ providedIn: 'root' })
export class MarkdownService {
  private readonly bidi = inject(BidiService);

  private readonly urlRe =
    /https?:\/\/[A-Za-z0-9._~:/?#\[\]@!$&'()*+,;=%\-]+/;

  /**
   * Renders Markdown to HTML. Output is escaped except for intentional tags
   * produced by this local renderer (trust boundary: no user-supplied HTML).
   */
  render(source: string, baseDir: 'ltr' | 'rtl' | 'auto' = 'auto', emptyLabel = ''): string {
    const text = String(source ?? '').replace(/\r\n?/g, '\n');
    if (!text.trim()) {
      return `<p class="md-empty">${this.escapeHtml(emptyLabel)}</p>`;
    }

    const lines = text.split('\n');
    const html: string[] = [];
    let index = 0;
    let inUl = false;
    let inOl = false;
    let para: string[] = [];

    const closeLists = () => {
      if (inUl) {
        html.push('</ul>');
        inUl = false;
      }
      if (inOl) {
        html.push('</ol>');
        inOl = false;
      }
    };

    const flushPara = () => {
      if (!para.length) return;
      const body = para.join('\n');
      const dir = baseDir === 'auto' ? this.directionOf(body) : baseDir;
      html.push(`<p dir="${dir}">${this.inline(body).replace(/\n/g, '<br />')}</p>`);
      para = [];
    };

    while (index < lines.length) {
      const line = lines[index];

      const fence = line.match(/^```(\w*)\s*$/);
      if (fence) {
        flushPara();
        closeLists();
        const lang = fence[1] || '';
        const chunk: string[] = [];
        index += 1;
        while (index < lines.length && !/^```\s*$/.test(lines[index])) {
          chunk.push(lines[index]);
          index += 1;
        }
        index += 1;
        html.push(
          `<pre class="md-pre" dir="ltr"><code class="language-${this.escapeHtml(
            lang
          )}">${this.escapeHtml(chunk.join('\n'))}</code></pre>`
        );
        continue;
      }

      if (
        index + 1 < lines.length &&
        line.includes('|') &&
        this.isTableSeparator(lines[index + 1])
      ) {
        flushPara();
        closeLists();
        const headerLine = line;
        const alignLine = lines[index + 1];
        index += 2;
        const bodyLines: string[] = [];
        while (index < lines.length && lines[index].includes('|') && lines[index].trim()) {
          bodyLines.push(lines[index]);
          index += 1;
        }
        html.push(this.renderTable(headerLine, alignLine, bodyLines));
        continue;
      }

      const heading = line.match(/^(#{1,6})\s+(.+)$/);
      if (heading) {
        flushPara();
        closeLists();
        const level = heading[1].length;
        const content = heading[2];
        const dir = baseDir === 'auto' ? this.directionOf(content) : baseDir;
        html.push(`<h${level} dir="${dir}">${this.inline(content)}</h${level}>`);
        index += 1;
        continue;
      }

      if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
        flushPara();
        closeLists();
        html.push('<hr />');
        index += 1;
        continue;
      }

      if (/^>\s?/.test(line)) {
        flushPara();
        closeLists();
        const quote: string[] = [];
        while (index < lines.length && /^>\s?/.test(lines[index])) {
          quote.push(lines[index].replace(/^>\s?/, ''));
          index += 1;
        }
        const body = quote.join('\n');
        const dir = baseDir === 'auto' ? this.directionOf(body) : baseDir;
        html.push(
          `<blockquote dir="${dir}">${this.inline(body).replace(/\n/g, '<br />')}</blockquote>`
        );
        continue;
      }

      const ul = line.match(/^[-*+]\s+(.+)$/);
      if (ul) {
        flushPara();
        if (inOl) {
          html.push('</ol>');
          inOl = false;
        }
        if (!inUl) {
          html.push('<ul>');
          inUl = true;
        }
        const dir = baseDir === 'auto' ? this.directionOf(ul[1]) : baseDir;
        html.push(`<li dir="${dir}">${this.inline(ul[1])}</li>`);
        index += 1;
        continue;
      }

      const ol = line.match(/^\d+[.)]\s+(.+)$/);
      if (ol) {
        flushPara();
        if (inUl) {
          html.push('</ul>');
          inUl = false;
        }
        if (!inOl) {
          html.push('<ol>');
          inOl = true;
        }
        const dir = baseDir === 'auto' ? this.directionOf(ol[1]) : baseDir;
        html.push(`<li dir="${dir}">${this.inline(ol[1])}</li>`);
        index += 1;
        continue;
      }

      if (!line.trim()) {
        flushPara();
        closeLists();
        index += 1;
        continue;
      }

      closeLists();
      para.push(line);
      index += 1;
    }

    flushPara();
    closeLists();
    return html.join('\n');
  }

  escapeHtml(value: string): string {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  private directionOf(text: string): 'ltr' | 'rtl' {
    return this.bidi.firstStrongDirection(text) === 'rtl' ? 'rtl' : 'ltr';
  }

  private inline(text: string): string {
    const tokens: string[] = [];
    const keep = (html: string) => {
      tokens.push(html);
      return `\u0000T${tokens.length - 1}\u0000`;
    };

    let value = String(text);

    value = value.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, url) =>
      keep(
        `<img src="${this.escapeHtml(url)}" alt="${this.escapeHtml(alt)}" class="md-img" loading="lazy" />`
      )
    );

    value = value.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) =>
      keep(
        `<a href="${this.escapeHtml(url)}" target="_blank" rel="noopener noreferrer" dir="ltr">${this.escapeHtml(label)}</a>`
      )
    );

    value = value.replace(/`([^`]+)`/g, (_, code) =>
      keep(`<code dir="ltr" class="md-code">${this.escapeHtml(code)}</code>`)
    );

    value = this.escapeHtml(value);

    value = value.replace(this.urlRe, (url) =>
      keep(
        `<a href="${url}" target="_blank" rel="noopener noreferrer" dir="ltr">${url}</a>`
      )
    );

    value = value.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    value = value.replace(/__([^_]+)__/g, '<strong>$1</strong>');
    value = value.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
    value = value.replace(/(^|[^_])_([^_\n]+)_(?!_)/g, '$1<em>$2</em>');
    value = value.replace(/~~([^~]+)~~/g, '<del>$1</del>');

    return value.replace(/\u0000T(\d+)\u0000/g, (_, i) => tokens[Number(i)]);
  }

  private isTableSeparator(line: string): boolean {
    return /^\s*\|?[\s:|-]+\|[\s:|-]+\|?\s*$/.test(line) && /---/.test(line);
  }

  private splitRow(line: string): string[] {
    let row = line.trim();
    if (row.startsWith('|')) row = row.slice(1);
    if (row.endsWith('|')) row = row.slice(0, -1);
    return row.split('|').map((cell) => cell.trim());
  }

  private renderTable(headerLine: string, alignLine: string, bodyLines: string[]): string {
    const headers = this.splitRow(headerLine);
    const aligns = this.splitRow(alignLine).map((cell) => {
      const left = cell.startsWith(':');
      const right = cell.endsWith(':');
      if (left && right) return 'center';
      if (right) return 'right';
      if (left) return 'left';
      return '';
    });

    const thead = headers
      .map((header, i) => {
        const align = aligns[i] ? ` style="text-align:${aligns[i]}"` : '';
        return `<th${align}>${this.inline(header)}</th>`;
      })
      .join('');

    const rows = bodyLines
      .map((line) => {
        const cells = this.splitRow(line);
        const tds = headers
          .map((_, i) => {
            const align = aligns[i] ? ` style="text-align:${aligns[i]}"` : '';
            return `<td${align}>${this.inline(cells[i] || '')}</td>`;
          })
          .join('');
        return `<tr>${tds}</tr>`;
      })
      .join('');

    return `<div class="md-table-wrap" dir="rtl"><table class="md-table"><thead><tr>${thead}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }
}
