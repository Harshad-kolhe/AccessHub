'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FileDownIcon, XIcon } from 'lucide-react';
import { SearchableSelect } from '@/components/searchable-select';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import type { AuditFacets } from '@/lib/types';
import { ENTITY_LABELS, auditHref, type AuditFilters as Filters } from './filters';

const ALL = 'all';

/**
 * One row of filters above the log; every change updates the URL, so filtered views can be shared. The values
 * live in local state, so a second change made before the first navigation finishes keeps the first. When the
 * URL changes some other way ("Clear filters", the back button), the filters follow it.
 */
export function AuditFilters({ filters: fromUrl, facets, exportHref }: { filters: Filters; facets: AuditFacets; exportHref: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [filters, setFilters] = useState(fromUrl);
  const urlKey = auditHref(fromUrl, { page: fromUrl.page });
  const [lastUrlKey, setLastUrlKey] = useState(urlKey);

  // Adopt a URL change made elsewhere; while our own navigations are in flight, an earlier one landing is ignored.
  if (lastUrlKey !== urlKey) {
    setLastUrlKey(urlKey);
    if (!pending) setFilters(fromUrl);
  }
  const set = (changes: Partial<Record<keyof Filters, string | undefined>>) => {
    const next = { ...filters, ...changes, page: 1 };
    setFilters(next);
    startTransition(() => router.replace(auditHref(next, {}), { scroll: false }));
  };
  const active = Boolean(filters.from || filters.to || filters.actor || filters.entity || filters.action);

  return (
    <div className="mb-4 rounded-xl border bg-card px-4 py-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(5,minmax(0,1fr))_auto]">
        <Field>
          <FieldLabel htmlFor="audit-from">From</FieldLabel>
          <Input id="audit-from" type="date" value={filters.from ?? ''} onChange={(e) => set({ from: e.target.value || undefined })} />
        </Field>
        <Field>
          <FieldLabel htmlFor="audit-to">To</FieldLabel>
          <Input id="audit-to" type="date" value={filters.to ?? ''} onChange={(e) => set({ to: e.target.value || undefined })} />
        </Field>
        <Field>
          <FieldLabel htmlFor="audit-actor">Who</FieldLabel>
          <SearchableSelect
            id="audit-actor"
            value={filters.actor ?? ALL}
            onValueChange={(value) => set({ actor: value === ALL ? undefined : value })}
            searchPlaceholder="Search people…"
            emptyText="No one matches."
            options={[{ value: ALL, label: 'Anyone' }, ...facets.actors.map((actor) => ({ value: actor.id, label: actor.name }))]}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="audit-entity">What</FieldLabel>
          <SearchableSelect
            id="audit-entity"
            value={filters.entity ?? ALL}
            onValueChange={(value) => set({ entity: value === ALL ? undefined : value })}
            options={[{ value: ALL, label: 'Everything' }, ...facets.entityTypes.map((type) => ({ value: type, label: ENTITY_LABELS[type] ?? type }))]}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="audit-action">Action</FieldLabel>
          <SearchableSelect
            id="audit-action"
            value={filters.action ?? ALL}
            onValueChange={(value) => set({ action: value === ALL ? undefined : value })}
            options={[
              { value: ALL, label: 'Any action' },
              ...facets.actions.map((action) => ({ value: action, label: action.replace(/([a-z])([A-Z])/g, '$1 $2') })),
            ]}
          />
        </Field>
        <div className="flex items-end gap-2">
          <Button asChild variant="outline">
            <a href={exportHref} download>
              <FileDownIcon />
              CSV
            </a>
          </Button>
        </div>
      </div>
      {(pending || active) && (
        <div className="mt-2 flex min-h-6 items-center gap-3 text-sm text-muted-foreground">
          {pending && <Spinner className="size-3.5" />}
          {active && (
            <Link href="/app/audit" className="inline-flex items-center gap-1 underline-offset-4 hover:text-foreground hover:underline">
              <XIcon className="size-3.5" aria-hidden="true" />
              Clear filters
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
