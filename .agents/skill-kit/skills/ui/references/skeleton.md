# Skeleton (shimmer) - code reference

Read this when writing a loading placeholder.
`<angle brackets>` and `PREFIX` are MISSING until found or asked. Check `input()`, `@switch`, and `styleUrl` against the installed Angular version.

## Contents

1. Skeleton component
2. Shimmer styles
3. Section component with a view input
4. Image element
5. Ionic

## 1. Skeleton component

File: `<shared path>/skeleton.component.ts` - layer: shared UI component. Create it only if the repo has none. It knows no feature.

```ts
export type SkeletonShape = 'text' | 'circle' | 'rect';

@Component({
  selector: 'PREFIX-skeleton',
  template: '',
  styleUrl: './skeleton.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[class]': "'skeleton skeleton--' + shape()" },
})
export class SkeletonComponent {
  readonly shape = input.required<SkeletonShape>();
}
```

The skeleton fills its wrapper. The wrapper is the real element's own class, so size always matches the real element. For a text line, give the wrapper a block size from the text's line-height token.

## 2. Shimmer styles

File: `<shared path>/skeleton.component.scss`. Token names are placeholders: define component tokens that reference semantic tokens, and ask for any motion value the repo lacks.

```scss
:host {
  display: block;
  inline-size: 100%;
  block-size: 100%;
}

.skeleton {
  border-radius: var(--skeleton-radius);
  background-color: var(--skeleton-base);
  background-image: linear-gradient(
    90deg,
    var(--skeleton-base) 25%,
    var(--skeleton-highlight) 50%,
    var(--skeleton-base) 75%
  );
  background-size: 200% 100%;
  animation: skeleton-shimmer var(--skeleton-duration) linear infinite;
}

.skeleton--circle {
  border-radius: 50%;
}

@keyframes skeleton-shimmer {
  from { background-position: 200% 0; }
  to { background-position: -200% 0; }
}

:host-context([dir='rtl']) .skeleton {
  animation-direction: reverse;
}

@media (prefers-reduced-motion: reduce) {
  .skeleton {
    animation: none;
  }
}
```

## 3. Section component with a view input

A section is presentational. It receives the view state and the data. It never reads a store.

File: `<feature>/<section>.component.ts`

```ts
export class ItemsSectionComponent {
  readonly view = input.required<LoadView>(); // LoadView: see skills/state references
  readonly items = input<readonly ItemVm[] | null>(null); // null = no data yet
}
```

File: `<feature>/<section>.component.html`

```html
<section [attr.aria-busy]="view() === 'loading'">
  @switch (view()) {
    @case ('loading') {
      <!-- one skeleton per content element of the real layout, in the real wrappers -->
      <div class="<avatar wrapper class>"><PREFIX-skeleton shape="circle"></PREFIX-skeleton></div>
      <div class="<title wrapper class>"><PREFIX-skeleton shape="text"></PREFIX-skeleton></div>
    }
    @case ('error') { <!-- error markup from the spec --> }
    @case ('empty') { <!-- empty markup from the spec --> }
    @case ('content') { <!-- real markup; data refreshes in place --> }
  }
</section>
```

The container supplies the state:

```html
<PREFIX-items-section [view]="store.view()" [items]="store.items()"></PREFIX-items-section>
```

`idle` renders nothing. The number of repeated list rows in the loading branch comes from the spec. Unknown -> ask.

No data source yet: build the section, the skeleton, and the `view` input anyway. The container passes the view from a store created through the `skills/state` Gate, so wiring the API later changes nothing in the section.

## 4. Image element

The load state of one image is UI-only state, so the component owns it.

```ts
protected readonly loaded = signal(false);
```

```html
<div class="<image wrapper class>">
  @if (!loaded()) {
    <PREFIX-skeleton shape="rect"></PREFIX-skeleton>
  }
  <img [src]="src()" [alt]="alt()" [class.<loaded class>]="loaded()" (load)="loaded.set(true)" />
</div>
```

Hide the image with a class (for example opacity 0 until loaded), not with `hidden` or `display: none`, so the browser still loads it. What a failed image shows comes from the spec.

## 5. Ionic

Ionic ships a skeleton component. Reuse it instead of building one. Confirm the name and import in the Ionic docs for the installed major.

```html
<div class="<title wrapper class>">
  <ion-skeleton-text [animated]="true"></ion-skeleton-text>
</div>
```

Import `IonSkeletonText` from the standalone entry point the docs name.
