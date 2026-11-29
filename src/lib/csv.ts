/** JSON → CSV conversion, kept pure for testing. */

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

/** Flattens nested objects with dot notation; arrays of primitives are joined, arrays of objects are indexed. */
export function flattenObject(value: Json, prefix = "", out: Record<string, string | number | boolean | null> = {}) {
  if (value === null || typeof value !== "object") {
    out[prefix || "value"] = value;
    return out;
  }
  if (Array.isArray(value)) {
    if (value.every((v) => v === null || typeof v !== "object")) {
      out[prefix || "value"] = value.map((v) => (v === null ? "" : String(v))).join("; ");
    } else {
      value.forEach((v, i) => flattenObject(v, prefix ? `${prefix}.${i}` : String(i), out));
    }
    return out;
  }
  const keys = Object.keys(value);
  if (keys.length === 0 && prefix) out[prefix] = "";
  for (const k of keys) flattenObject(value[k], prefix ? `${prefix}.${k}` : k, out);
  return out;
}

/**
 * Quotes a cell per RFC 4180 and neutralises spreadsheet formula injection
 * (cells starting with = + - @ tab or CR are prefixed with an apostrophe).
 */
export function csvCell(value: unknown): string {
  if (value === undefined || value === null) return "";
  let s = String(value);
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) || s !== s.trim() ? `"${s.replace(/"/g, '""')}"` : s;
}

export function jsonToCsv(input: string, delimiter = ","): { csv: string; rows: number; columns: number } {
  const parsed = JSON.parse(input) as Json;
  const records = Array.isArray(parsed) ? parsed : [parsed];
  if (records.length === 0) throw new Error("The JSON array is empty.");
  const flat = records.map((r) => flattenObject(r));
  const headers = Array.from(new Set(flat.flatMap((r) => Object.keys(r))));
  const lines = [headers.map(csvCell).join(delimiter), ...flat.map((r) => headers.map((h) => csvCell(r[h])).join(delimiter))];
  return { csv: lines.join("\r\n"), rows: flat.length, columns: headers.length };
}
