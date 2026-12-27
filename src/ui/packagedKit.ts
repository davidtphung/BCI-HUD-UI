// The ZIP includes its own copy of the UI, without a nested copy of the ZIP.
// A Vite preview can use the same host and port, so the URL alone is ambiguous.
export const packagedKit =
  typeof document !== 'undefined' && !!document.querySelector('meta[name="telepathy-kit"]')
