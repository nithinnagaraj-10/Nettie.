/** Pure calculator logic, kept separate from the UI so it can be unit-tested. */

export interface EmiResult {
  emi: number;
  totalPayment: number;
  totalInterest: number;
}

/** Monthly EMI for a reducing-balance loan. Handles 0% interest (principal ÷ months). */
export function calculateEmi(principal: number, annualRatePercent: number, months: number): EmiResult {
  if (!(principal > 0) || !(months > 0) || !(annualRatePercent >= 0)) {
    return { emi: 0, totalPayment: 0, totalInterest: 0 };
  }
  const r = annualRatePercent / 12 / 100;
  const emi = r === 0 ? principal / months : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}

export interface GstResult {
  net: number;
  gst: number;
  total: number;
}

/** GST either added on top of `amount` (exclusive) or extracted from it (inclusive). */
export function calculateGst(amount: number, ratePercent: number, mode: "exclusive" | "inclusive"): GstResult {
  if (!Number.isFinite(amount) || !Number.isFinite(ratePercent)) return { net: 0, gst: 0, total: 0 };
  if (mode === "exclusive") {
    const gst = (amount * ratePercent) / 100;
    return { net: amount, gst, total: amount + gst };
  }
  const net = amount / (1 + ratePercent / 100);
  return { net, gst: amount - net, total: amount };
}

/** Parses "YYYY-MM-DD" as a *local* calendar date (new Date("…") would use UTC and shift the day). */
export function parseLocalDate(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.getMonth() === Number(m[2]) - 1 ? d : null;
}

/** Today's local date as "YYYY-MM-DD" (toISOString() would give the UTC date). */
export function todayLocalISO(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const dayNumber = (d: Date) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);

export interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  daysToNextBirthday: number;
}

export function calculateAge(birth: Date, target: Date): AgeResult | null {
  if (dayNumber(target) < dayNumber(birth)) return null;

  let years = target.getFullYear() - birth.getFullYear();
  let months = target.getMonth() - birth.getMonth();
  let days = target.getDate() - birth.getDate();
  if (days < 0) {
    months -= 1;
    days += new Date(target.getFullYear(), target.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = dayNumber(target) - dayNumber(birth);

  // Feb 29 birthdays are celebrated on Feb 28 in non-leap years.
  const birthdayIn = (year: number) => {
    const d = new Date(year, birth.getMonth(), birth.getDate());
    return d.getMonth() === birth.getMonth() ? d : new Date(year, birth.getMonth() + 1, 0);
  };
  let next = birthdayIn(target.getFullYear());
  if (dayNumber(next) < dayNumber(target)) next = birthdayIn(target.getFullYear() + 1);

  return {
    years,
    months,
    days,
    totalDays,
    totalWeeks: Math.floor(totalDays / 7),
    daysToNextBirthday: dayNumber(next) - dayNumber(target),
  };
}
