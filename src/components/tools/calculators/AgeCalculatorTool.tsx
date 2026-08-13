"use client";

import React, { useState } from "react";
import { Calendar, Cake, Clock } from "lucide-react";

export function AgeCalculatorTool() {
  const [dob, setDob] = useState<string>("1998-05-15");
  const [targetDate, setTargetDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );

  const calculateAge = () => {
    if (!dob) return null;
    const birth = new Date(dob);
    const target = new Date(targetDate);

    if (isNaN(birth.getTime()) || isNaN(target.getTime())) return null;

    let years = target.getFullYear() - birth.getFullYear();
    let months = target.getMonth() - birth.getMonth();
    let days = target.getDate() - birth.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonthLastDay = new Date(
        target.getFullYear(),
        target.getMonth(),
        0
      ).getDate();
      days += prevMonthLastDay;
    }

    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const diffTime = Math.abs(target.getTime() - birth.getTime());
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const totalHours = totalDays * 24;

    // Next Birthday Calculation
    const nextBdayYear =
      target.getMonth() > birth.getMonth() ||
      (target.getMonth() === birth.getMonth() && target.getDate() > birth.getDate())
        ? target.getFullYear() + 1
        : target.getFullYear();

    const nextBday = new Date(nextBdayYear, birth.getMonth(), birth.getDate());
    const daysToNextBday = Math.ceil(
      (nextBday.getTime() - target.getTime()) / (1000 * 60 * 60 * 24)
    );

    return { years, months, days, totalDays, totalHours, daysToNextBday };
  };

  const stats = calculateAge();

  return (
    <div className="space-y-6">
      {/* Pickers */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
            Date of Birth
          </label>
          <input
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="w-full h-11 px-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm font-semibold"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
            Calculate Age On Date
          </label>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full h-11 px-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm font-semibold"
          />
        </div>
      </div>

      {/* Results */}
      {stats && (
        <div className="space-y-6">
          <div className="p-8 rounded-2xl bg-[#F4F0E6]/60 dark:bg-zinc-800/60 border border-[#E2DDD0] dark:border-zinc-700 text-center">
            <p className="text-xs font-semibold text-[#141517] dark:text-[#F4F0E6] uppercase tracking-wider">
              Exact Age
            </p>
            <p className="text-3xl sm:text-5xl font-black text-[#141517] dark:text-[#F4F0E6] font-mono mt-2">
              {stats.years} <span className="text-lg text-[#9E8A63] dark:text-[#D4C39C]">Years</span> {stats.months}{" "}
              <span className="text-lg text-[#9E8A63] dark:text-[#D4C39C]">Months</span> {stats.days}{" "}
              <span className="text-lg text-[#9E8A63] dark:text-[#D4C39C]">Days</span>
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
