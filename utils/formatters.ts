export function formatCabinets(
  cabinets: Record<string, any> | null | undefined,
): string {
  if (!cabinets) {
    return "-";
  }
  const ids = Object.keys(cabinets);
  return ids.length > 0 ? ids.join(", ") : "-";
}
