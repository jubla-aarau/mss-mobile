export function limitSearchHistory(
  history: string[],
  newTerm: string,
): string[] {
  const cleaned = newTerm.trim();
  if (!cleaned) return history;

  const filtered = history.filter(
    (term) => term.toLowerCase() !== cleaned.toLowerCase(),
  );
  return [cleaned, ...filtered].slice(0, 5);
}
