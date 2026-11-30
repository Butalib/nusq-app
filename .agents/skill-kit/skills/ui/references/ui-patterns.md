# UI patterns - code reference

Read this when writing code for a pattern chosen in `SKILL.md`.
`<angle brackets>` are MISSING until found or asked. Check that `input()`, `output()` and `@for` exist in the installed Angular version before using them.

## Contents

1. Configuration object component
2. Content projection
3. Ionic page skeleton

## 1. Configuration object component

Files: `<shared path>/data-list.component.ts` and `.html` - layer: shared UI component. It knows nothing about any feature.

```ts
export interface ColumnDef<T> {
  key: keyof T & string;
  header: string; // text comes from the caller's spec
}

export interface DataListConfig<T> {
  columns: readonly ColumnDef<T>[];
  trackBy: keyof T & string;
}

@Component({
  selector: '<prefix>-data-list',
  templateUrl: './data-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataListComponent<T> {
  readonly config = input.required<DataListConfig<T>>();
  readonly rows = input.required<readonly T[]>();
  readonly rowSelected = output<T>();
}
```

```html
<table>
  <thead>
    <tr>
      @for (col of config().columns; track col.key) {
        <th scope="col">{{ col.header }}</th>
      }
    </tr>
  </thead>
  <tbody>
    @for (row of rows(); track row[config().trackBy]) {
      <tr>
        @for (col of config().columns; track col.key) {
          <td>{{ row[col.key] }}</td>
        }
      </tr>
    }
  </tbody>
</table>
```

The feature supplies `config` and `rows`. Loading, empty, and error states live in the caller (contract rule 12), unless the spec says otherwise.

## 2. Content projection

```html
<section>
  <header><ng-content select="[card-title]"></ng-content></header>
  <ng-content></ng-content>
</section>
```

The caller marks the title element with `card-title`. The component owns structure; the caller owns content.

## 3. Ionic page skeleton

Verify names against the installed Ionic major.

```html
<ion-header>
  <ion-toolbar>
    <ion-title><!-- title from the spec --></ion-title>
  </ion-toolbar>
</ion-header>

<ion-content>
  <!-- page content -->
</ion-content>
```

Import Ionic components from the standalone entry point the Ionic docs name for the installed major, and import only the ones the template uses.
