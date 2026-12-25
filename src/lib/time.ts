/** India has one timezone and no daylight saving, so a fixed offset is exact. */
const INDIA_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

const inIndia = (iso: string) => new Date(new Date(iso).getTime() + INDIA_OFFSET_MS);

export function hourInIndia(iso: string): number {
  return inIndia(iso).getUTCHours();
}

const twoDigits = (n: number) => String(n).padStart(2, "0");

export const hourRange = (hour: number) => `${twoDigits(hour)}:00 to ${twoDigits((hour + 1) % 24)}:00`;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function clockTime(iso: string): string {
  const date = inIndia(iso);
  return `${twoDigits(date.getUTCHours())}:${twoDigits(date.getUTCMinutes())}`;
}

/** Written out by hand so the server and every browser produce the same text. */
export function publishedLabel(iso: string, nowIso: string): string {
  const age = new Date(nowIso).getTime() - new Date(iso).getTime();
  if (age >= 0 && age < HOUR) {
    const minutes = Math.floor(age / MINUTE);
    return minutes < 2 ? "Just now" : `${minutes} minutes ago`;
  }
  if (age >= 0 && age < 24 * HOUR) {
    const hours = Math.floor(age / HOUR);
    return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  }
  const date = inIndia(iso);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}, ${clockTime(iso)}`;
}
