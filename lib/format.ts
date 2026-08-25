const WEEKDAYS_TH = [
  "อาทิตย์",
  "จันทร์",
  "อังคาร",
  "พุธ",
  "พฤหัสบดี",
  "ศุกร์",
  "เสาร์",
] as const;

/** DB weekday convention: 0 = Sunday (EXTRACT(DOW)). */
export function weekdayNameTh(weekday: number): string {
  return WEEKDAYS_TH[weekday] ?? "";
}

/** Satang minor units → Thai Baht display, e.g. 50000 → "฿500". */
export function formatThb(satang: number): string {
  return `฿${(satang / 100).toLocaleString("th-TH", {
    maximumFractionDigits: 0,
  })}`;
}

export function formatDateTh(date: Date | string): string {
  const value = typeof date === "string" ? new Date(date) : date;
  return value.toLocaleDateString("th-TH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** "17:00:00" → "17:00" */
export function formatTime(time: string): string {
  return time.slice(0, 5);
}
