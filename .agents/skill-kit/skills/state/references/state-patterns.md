# State patterns - code reference

Read this when writing code for a pattern chosen in `SKILL.md`.
Placeholders in `<angle brackets>` are MISSING until you find or ask for them. Never fill them from imagination.

Verify API names against the installed Angular version. Resource API names changed between majors (for example `request` became `params`). Check https://angular.dev/guide/signals before relying on them.

## Contents

1. Service-with-signals store, with loading status
2. Adapter at the boundary
3. Provider Factory with InjectionToken
4. linkedSignal

## 1. Service-with-signals store, with loading status

File: `<feature>/data-access/<feature>.store.ts` - layer: feature service.

File: `<shared path>/load-state.ts` - one copy, used by every store and section.

```ts
export type LoadStatus = 'idle' | 'loading' | 'success' | 'error';
export type LoadView = 'idle' | 'loading' | 'error' | 'empty' | 'content';
```

File: `<feature>/data-access/<feature>.store.ts`

```ts
@Injectable({ providedIn: 'root' })
export class ItemStore {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(ITEMS_API_URL); // token, never a hardcoded URL

  private readonly _items = signal<ItemVm[] | null>(null); // null = no data yet
  private readonly _status = signal<LoadStatus>('idle');

  readonly items = this._items.asReadonly();
  readonly status = this._status.asReadonly();

  readonly view = computed<LoadView>(() => {
    const items = this._items();
    if (this._status() === 'error') return 'error';
    if (items === null) return this._status() === 'loading' ? 'loading' : 'idle';
    return items.length === 0 ? 'empty' : 'content';
  });
  readonly isRefreshing = computed(
    () => this._status() === 'loading' && this._items() !== null,
  );

  async load(): Promise<void> {
    this._status.set('loading');
    try {
      const dtos = await firstValueFrom(this.http.get<ItemDto[]>(this.apiUrl));
      this._items.set(dtos.map(toItemVm));
      this._status.set('success');
    } catch {
      this._status.set('error'); // error text lives in the UI, from the spec
    }
  }
}
```

The component reads `view()` and switches on it. It owns no loading flag.

## 2. Adapter at the boundary

File: `<feature>/data-access/<feature>.mapper.ts` - layer: mapper. Pure function, no Angular imports.

```ts
export function toItemVm(dto: ItemDto): ItemVm {
  return { id: dto.<id field>, title: dto.<title field> };
}
```

Field names come from the real DTO. If the DTO is not FOUND or GIVEN, ask for it.

## 3. Provider Factory with InjectionToken

File: `<feature>/<feature>.providers.ts` - layer: provider.

```ts
export interface TableConfig {
  columns: ColumnDef[];
  pageSize: number;
}

export const TABLE_CONFIG = new InjectionToken<TableConfig>('TABLE_CONFIG');

export function provideTable(config: TableConfig): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: TABLE_CONFIG, useValue: config }]);
}
```

The config has no defaults here on purpose. A default is a value someone chose; ask who chooses it.

A consumer reads it with `inject(TABLE_CONFIG)`. Add `withX()` functions only when the service has optional capabilities.

## 4. linkedSignal

```ts
readonly options = signal<string[]>(['<a>', '<b>']);
readonly selected = linkedSignal(() => this.options()[0]); // resets when options change
```

Use it instead of an `effect()` that copies one signal into another.
