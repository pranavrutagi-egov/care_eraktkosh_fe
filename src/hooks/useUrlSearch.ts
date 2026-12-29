import { useEffect, useState } from "react";

import { useDebounce } from "@/hooks/useDebounce";
import { cleanText } from "@/lib/bloodStock";

/** Search box text, debounced into the URL's `search` param. */
export function useUrlSearch(
  urlSearch: string,
  updateQuery: (patch: { search?: string }) => void,
) {
  const [search, setSearch] = useState(urlSearch);
  const debouncedSearch = cleanText(useDebounce(search, 300));
  useEffect(() => {
    if (debouncedSearch !== urlSearch)
      updateQuery({ search: debouncedSearch || undefined });
    // Only typing writes the URL; the effect below handles outside changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);
  useEffect(() => {
    // Equal means this page wrote the URL; leave newer typing in the box alone.
    if (urlSearch !== debouncedSearch) setSearch(urlSearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlSearch]);
  return [search, setSearch] as const;
}
