'use client';

import { useState, useTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { SearchableSelect } from '@/components/searchable-select';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Spinner } from '@/components/ui/spinner';

/**
 * Choosing a person or a permission updates the URL; the server answers with the check. Both choices live in
 * local state, so picking the second before the first navigation finishes keeps the first. When the URL changes
 * from elsewhere (the command menu, the back button), the form follows it.
 */
export function CheckerForm({
  people,
  permissions,
  user,
  permission,
}: {
  people: { id: string; name: string; email: string }[];
  permissions: { code: string; label: string }[];
  user?: string;
  permission?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const fromUrl = { user: user ?? '', permission: permission ?? '' };
  const [selection, setSelection] = useState(fromUrl);
  const [lastUrl, setLastUrl] = useState(fromUrl);

  // Adopt a URL change made elsewhere; while our own navigations are in flight, an earlier one landing is ignored.
  if (lastUrl.user !== fromUrl.user || lastUrl.permission !== fromUrl.permission) {
    setLastUrl(fromUrl);
    if (!pending) setSelection(fromUrl);
  }

  const choose = (change: Partial<typeof selection>) => {
    const next = { ...selection, ...change };
    setSelection(next);
    const query = new URLSearchParams();
    if (next.user) query.set('user', next.user);
    if (next.permission) query.set('permission', next.permission);
    startTransition(() => router.replace(`${pathname}?${query}`, { scroll: false }));
  };

  return (
    <FieldGroup className="grid gap-4 sm:grid-cols-2">
      <Field>
        <FieldLabel htmlFor="checker-user">Person</FieldLabel>
        <SearchableSelect
          id="checker-user"
          value={selection.user}
          onValueChange={(value) => choose({ user: value })}
          placeholder="Pick a person"
          searchPlaceholder="Search name or email…"
          emptyText="No one matches."
          options={people.map((person) => ({ value: person.id, label: person.name, hint: person.email, keywords: [person.email] }))}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="checker-permission" className="flex items-center gap-2">
          Permission
          {pending && <Spinner className="size-3.5" />}
        </FieldLabel>
        <SearchableSelect
          id="checker-permission"
          value={selection.permission}
          onValueChange={(value) => choose({ permission: value })}
          placeholder="Pick a permission"
          searchPlaceholder="Search permissions…"
          emptyText="No permission matches."
          options={permissions.map((p) => ({ value: p.code, label: p.label, hint: <span className="font-mono">{p.code}</span>, keywords: [p.code] }))}
        />
      </Field>
    </FieldGroup>
  );
}
