import { describe, expect, it } from "vitest";
import { calculateAge, calculateEmi, calculateGst, parseLocalDate, todayLocalISO } from "../calculators";

describe("calculateEmi", () => {
  it("matches the standard formula", () => {
    // ₹10,00,000 at 8.5% for 20 years ≈ ₹8,678.23 / month
    const { emi } = calculateEmi(1_000_000, 8.5, 240);
    expect(emi).toBeCloseTo(8678.23, 1);
  });

  it("handles 0% interest as principal divided by months", () => {
    const r = calculateEmi(120_000, 0, 12);
    expect(r.emi).toBe(10_000);
    expect(r.totalInterest).toBe(0);
  });

  it("returns zeros for invalid input", () => {
    expect(calculateEmi(0, 8, 12).emi).toBe(0);
    expect(calculateEmi(1000, 8, 0).emi).toBe(0);
    expect(calculateEmi(1000, -1, 12).emi).toBe(0);
  });
});

describe("calculateGst", () => {
  it("adds GST in exclusive mode", () => {
    expect(calculateGst(1000, 18, "exclusive")).toEqual({ net: 1000, gst: 180, total: 1180 });
  });

  it("extracts GST in inclusive mode", () => {
    const r = calculateGst(1180, 18, "inclusive");
    expect(r.net).toBeCloseTo(1000, 6);
    expect(r.gst).toBeCloseTo(180, 6);
    expect(r.total).toBe(1180);
  });
});

describe("dates", () => {
  it("parses YYYY-MM-DD as a local date", () => {
    const d = parseLocalDate("1998-05-15")!;
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([1998, 4, 15]);
  });

  it("rejects impossible dates", () => {
    expect(parseLocalDate("2023-02-30")).toBeNull();
    expect(parseLocalDate("nonsense")).toBeNull();
  });

  it("formats today in local time", () => {
    expect(todayLocalISO(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});

describe("calculateAge", () => {
  it("computes years, months and days", () => {
    const r = calculateAge(new Date(1998, 4, 15), new Date(2026, 10, 29))!;
    expect([r.years, r.months, r.days]).toEqual([28, 6, 14]);
  });

  it("is zero on the birth date and counts to the next birthday", () => {
    const r = calculateAge(new Date(2000, 0, 1), new Date(2000, 0, 1))!;
    expect(r.totalDays).toBe(0);
    expect(r.daysToNextBirthday).toBe(0);
  });

  it("returns null when the target is before birth", () => {
    expect(calculateAge(new Date(2020, 0, 2), new Date(2020, 0, 1))).toBeNull();
  });

  it("treats Feb 29 birthdays as Feb 28 in common years", () => {
    const r = calculateAge(new Date(2000, 1, 29), new Date(2023, 1, 1))!;
    expect(r.daysToNextBirthday).toBe(27);
  });
});
