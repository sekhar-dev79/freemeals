'use client';

import { useEffect, useRef } from 'react';

/** Moves to the first field that needs fixing each time the form comes back with a new result. */
export function useFocusFirstError(result: unknown) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (result) form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]')?.focus();
  }, [result]);
  return form;
}
