"use client";

import React, { useState } from "react";
import { ArrowLeftRight } from "lucide-react";

type UnitCategory = "length" | "weight" | "temperature" | "area" | "speed" | "data";

const UNITS_MAP: Record<UnitCategory, { [unit: string]: number | ((val: number, to: string) => number) }> = {
  length: {
    Meters: 1,
    Kilometers: 1000,
    Centimeters: 0.01,
    Millimeters: 0.001,
    Miles: 1609.34,
    Yards: 0.9144,
    Feet: 0.3048,
    Inches: 0.0254,
  },
  weight: {
    Kilograms: 1,
    Grams: 0.001,
    Milligrams: 0.000001,
    Pounds: 0.453592,
    Ounces: 0.0283495,
    MetricTons: 1000,
  },
  temperature: {
    Celsius: 1,
    Fahrenheit: 2,
    Kelvin: 3,
  },
  area: {
    "Square Meters": 1,
    "Square Kilometers": 1000000,
    "Square Feet": 0.092903,
    Acres: 4046.86,
    Hectares: 10000,
  },
  speed: {
    "Meters per second": 1,
    "Kilometers per hour": 0.277778,
    "Miles per hour": 0.44704,
    Knots: 0.514444,
  },
  data: {
    Bytes: 1,
    Kilobytes: 1024,
    Megabytes: 1048576,
    Gigabytes: 1073741824,
    Terabytes: 1099511627776,
  },
};

export function UnitConverterTool() {
  const [category, setCategory] = useState<UnitCategory>("length");
  const [fromValue, setFromValue] = useState<number>(1);
  const [fromUnit, setFromUnit] = useState<string>("Meters");
  const [toUnit, setToUnit] = useState<string>("Feet");

  const units = Object.keys(UNITS_MAP[category]);

  const convert = (val: number, from: string, to: string): number => {
    if (category === "temperature") {
      if (from === to) return val;
      let celsius = val;
      if (from === "Fahrenheit") celsius = (val - 32) * (5 / 9);
      if (from === "Kelvin") celsius = val - 273.15;

      if (to === "Celsius") return celsius;
      if (to === "Fahrenheit") return celsius * (9 / 5) + 32;
      if (to === "Kelvin") return celsius + 273.15;
      return celsius;
    }

    const fromFactor = UNITS_MAP[category][from] as number;
    const toFactor = UNITS_MAP[category][to] as number;
    if (!fromFactor || !toFactor) return val;

    const baseValue = val * fromFactor;
    return baseValue / toFactor;
  };

  const toValue = convert(fromValue, fromUnit, toUnit);

  const handleCategoryChange = (cat: UnitCategory) => {
    setCategory(cat);
    const available = Object.keys(UNITS_MAP[cat]);
    setFromUnit(available[0]);
    setToUnit(available[1] || available[0]);
  };

  return (
    <div className="space-y-6">
      {/* Category selector */}
      <div className="bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] rounded-2xl p-6 shadow-2xs space-y-4">
        <label className="block text-xs font-bold text-[#141517] dark:text-[#F4F0E6]">
          Conversion Category
        </label>
        <div className="flex flex-wrap gap-2">
          {[
            { id: "length", label: "Length & Distance" },
            { id: "weight", label: "Weight & Mass" },
            { id: "temperature", label: "Temperature" },
            { id: "area", label: "Area" },
            { id: "speed", label: "Speed" },
            { id: "data", label: "Digital Data Storage" },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id as any)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all ${
                category === cat.id
                  ? "border-[#141517] dark:border-[#F4F0E6] bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517] font-bold shadow-2xs"
                  : "border-[#E2DDD0] dark:border-[#25272D] text-zinc-600 dark:text-zinc-400 hover:bg-[#F4F0E6]/50 dark:hover:bg-zinc-800/50"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Converter Panel */}
      <div className="bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] rounded-2xl p-6 shadow-2xs grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* From Input */}
        <div className="md:col-span-5 space-y-2">
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            From
          </label>
          <input
            type="number"
            value={fromValue}
            onChange={(e) => setFromValue(Number(e.target.value))}
            className="w-full h-12 px-4 rounded-xl border border-[#E2DDD0] dark:border-[#25272D] bg-[#F4F0E6]/40 dark:bg-zinc-800 text-base font-bold font-mono text-[#141517] dark:text-[#F4F0E6]"
          />
          <select
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-[#E2DDD0] dark:border-[#25272D] bg-[#F4F0E6]/40 dark:bg-zinc-800 text-xs font-semibold text-[#141517] dark:text-[#F4F0E6]"
          >
            {units.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        {/* Swap Button */}
        <div className="md:col-span-2 flex justify-center">
          <button
            type="button"
            onClick={() => {
              const temp = fromUnit;
              setFromUnit(toUnit);
              setToUnit(temp);
            }}
            className="p-3 rounded-2xl bg-[#EFEBE0] dark:bg-zinc-800 text-[#141517] dark:text-[#F4F0E6] hover:scale-110 transition-transform"
          >
            <ArrowLeftRight className="w-5 h-5" />
          </button>
        </div>

        {/* To Output */}
        <div className="md:col-span-5 space-y-2">
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            To
          </label>
          <div className="w-full h-12 px-4 rounded-xl border border-[#E2DDD0] dark:border-[#25272D] bg-[#F4F0E6]/60 dark:bg-zinc-800/80 text-base font-bold font-mono text-[#141517] dark:text-[#F4F0E6] flex items-center">
            {toValue.toLocaleString(undefined, { maximumFractionDigits: 6 })}
          </div>
          <select
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-[#E2DDD0] dark:border-[#25272D] bg-[#F4F0E6]/40 dark:bg-zinc-800 text-xs font-semibold text-[#141517] dark:text-[#F4F0E6]"
          >
            {units.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
