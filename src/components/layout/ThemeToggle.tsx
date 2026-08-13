"use client";

import { useEffect } from "react";

/**
 * Automatic Time-of-Day Theme Engine
 * Automatically sets Light Mode during daylight hours (06:00 to 18:00 IST)
 * and Dark Mode during nighttime/early morning hours (18:00 to 06:00 IST, e.g. IST 05:00).
 * Renders NO toggle button as requested.
 */
export function ThemeToggle() {
  useEffect(() => {
    const updateThemeByTime = () => {
      // Calculate current IST (UTC + 5:30) time
      const now = new Date();
      const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
      const istDate = new Date(utcMs + 5.5 * 3600000);
      const istHour = istDate.getHours();

      // Night / Early Morning (18:00 - 06:00 IST, e.g. 05:00 IST) => Dark Mode
      // Daylight (06:00 - 18:00 IST) => Light Mode
      const isNightTime = istHour < 6 || istHour >= 18;

      if (isNightTime) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    };

    updateThemeByTime();

    // Check every minute for seamless automatic transition
    const interval = setInterval(updateThemeByTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // No toggle button rendered
  return null;
}
