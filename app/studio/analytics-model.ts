export type LocationRow = { country: string; city: string; views: number };
export function countryTotals(rows: LocationRow[]) {
  const totals = new Map<string, number>();
  for (const row of rows) {
    const code = row.country.toUpperCase();
    if (/^[A-Z]{2}$/.test(code) && code !== "XX" && code !== "T1")
      totals.set(code, (totals.get(code) || 0) + Number(row.views));
  }
  return [...totals].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
export function countryColors(rows: LocationRow[]) {
  const totals = countryTotals(rows);
  const values = [...new Set(totals.map(([, v]) => v))];
  return new Map(
    totals.map(([code, views]) => {
      const rank = values.indexOf(views);
      const t = values.length === 1 ? 0 : rank / (values.length - 1);
      return [code, `hsl(139 37% ${Math.round(25 + t * 59)}%)`];
    }),
  );
}
