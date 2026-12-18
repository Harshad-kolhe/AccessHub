'use client';

import { useId, useState, type ReactNode } from 'react';
import { ChevronDownIcon } from 'lucide-react';
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export interface SelectOption {
  value: string;
  /** What the trigger shows once chosen, and the main text that search matches. */
  label: string;
  /** Shown before the label, in the list and in the trigger (a role's colour band, for example). */
  icon?: ReactNode;
  /** Secondary text after the label in the list only (an email, a permission code). */
  hint?: ReactNode;
  /** Extra text search should match, such as the email or code the hint shows. */
  keywords?: string[];
  disabled?: boolean;
}

/** Every word typed must appear somewhere in the label or keywords. Plain substrings, not fuzzy: no surprises. */
function matches(option: SelectOption, query: string) {
  const haystack = [option.label, ...(option.keywords ?? [])].join(' ').toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

/**
 * A dropdown with a search box: type to narrow the list, arrow keys and Enter to pick. Looks like the plain
 * Select trigger and keeps its roles (a combobox with options), so labels and tests treat it the same way.
 */
export function SearchableSelect({
  id,
  value,
  onValueChange,
  options,
  placeholder = 'Pick one',
  searchPlaceholder = 'Search…',
  emptyText = 'Nothing matches.',
  disabled,
  className,
}: {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const listId = useId();
  const selected = options.find((option) => option.value === value);
  const visible = options.filter((option) => matches(option, query));

  return (
    <Popover
      // Modal, like the plain Select: the list scrolls inside dialogs and the page behind stays put.
      modal
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery('');
      }}
    >
      <PopoverTrigger asChild disabled={disabled}>
        <button
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          data-placeholder={selected ? undefined : ''}
          className={cn(
            'flex h-8 w-full items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-left text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-placeholder:text-muted-foreground dark:bg-input/30 dark:hover:bg-input/50 [&_svg]:pointer-events-none [&_svg]:shrink-0',
            className,
          )}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            {selected?.icon}
            <span className="truncate">{selected?.label ?? placeholder}</span>
          </span>
          <ChevronDownIcon className="size-4 text-muted-foreground" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent id={listId} align="start" className="w-(--radix-popover-trigger-width) min-w-56 gap-0 p-0">
        {/* Filtering is ours (see matches), so cmdk only handles the keyboard and the highlighted row. */}
        <Command shouldFilter={false}>
          <CommandInput placeholder={searchPlaceholder} value={query} onValueChange={setQuery} />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            {visible.map((option) => (
              <CommandItem
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                data-checked={option.value === value}
                onSelect={() => {
                  onValueChange(option.value);
                  setOpen(false);
                  setQuery('');
                }}
              >
                {option.icon}
                <span className="truncate">{option.label}</span>
                {option.hint && <span className="truncate text-xs text-muted-foreground">{option.hint}</span>}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
