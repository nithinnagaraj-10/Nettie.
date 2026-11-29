"use client";

import React, { useState } from "react";
import { Calendar, Cake, Clock } from "lucide-react";
import { calculateAge, parseLocalDate, todayLocalISO } from "@/lib/calculators";

export function AgeCalculatorTool() {
  const [dob, setDob] = useState<string>("1998-05-15");
  const [targetDate, setTargetDate] = useState<string>(() => todayLocalISO());

  const birth = parseLocalDate(dob);
  const target = parseLocalDate(targetDate);
  const raw = birth && target ? calculateAge(birth, target) : null;
  const stats = raw && { ...raw, daysToNextBday: raw.daysToNextBirthday, totalHours: raw.totalDays * 24 };
  const invalidOrder = !!birth && !!target && !raw;


  return (
    <div className="space-y-6">
      {/* Pickers */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="agecalculator-date-of-birth-1" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
            Date of Birth
          </label>
          <input id="agecalculator-date-of-birth-1"
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="w-full h-11 px-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm font-semibold"
          />
        </div>

        <div>
          <label htmlFor="agecalculator-calculate-age-on-date-2" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
            Calculate Age On Date
          </label>
          <input id="agecalculator-calculate-age-on-date-2"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full h-11 px-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm font-semibold"
          />
        </div>
      </div>

      {/* Results */}
      {invalidOrder && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400 font-medium text-center bg-red-50 dark:bg-red-950/50 p-3 rounded-xl">
          The date of birth must be on or before the &quot;age at&quot; date.
        </p>
      )}

      {stats && (
        <div className="space-y-6">
          <div className="p-8 rounded-2xl bg-ivory/60 dark:bg-zinc-800/60 border border-line dark:border-zinc-700 text-center">
            <p className="text-xs font-semibold text-ink dark:text-ivory uppercase tracking-wider">
              Exact Age
            </p>
            <p className="text-3xl sm:text-5xl font-black text-ink dark:text-ivory font-mono mt-2">
              {stats.years} <span className="text-lg text-gold dark:text-gold-soft">Years</span> {stats.months}{" "}
              <span className="text-lg text-gold dark:text-gold-soft">Months</span> {stats.days}{" "}
              <span className="text-lg text-gold dark:text-gold-soft">Days</span>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm text-center">
              <div className="inline-flex p-2 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 mb-2">
                <Cake className="w-5 h-5" />
              </div>
              <p className="text-xs text-zinc-500">Next Birthday In</p>
              <p className="text-2xl font-black text-zinc-900 dark:text-zinc-100 font-mono mt-1">
                {stats.daysToNextBday} <span className="text-sm font-normal text-zinc-500">Days</span>
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm text-center">
              <div className="inline-flex p-2 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 mb-2">
                <Calendar className="w-5 h-5" />
              </div>
              <p className="text-xs text-zinc-500">Total Days Lived</p>
              <p className="text-2xl font-black text-zinc-900 dark:text-zinc-100 font-mono mt-1">
                {stats.totalDays.toLocaleString()}{" "}
                <span className="text-sm font-normal text-zinc-500">Days</span>
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm text-center">
              <div className="inline-flex p-2 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 mb-2">
                <Clock className="w-5 h-5" />
              </div>
              <p className="text-xs text-zinc-500">Total Hours Lived</p>
              <p className="text-2xl font-black text-zinc-900 dark:text-zinc-100 font-mono mt-1">
                {stats.totalHours.toLocaleString()}{" "}
                <span className="text-sm font-normal text-zinc-500">Hours</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
