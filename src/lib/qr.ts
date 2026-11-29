/** Builds the text encoded into a QR code for each content type. Pure for testing. */

export type QrContentType = "url" | "text" | "wifi" | "vcard" | "email" | "phone";
export type WifiEncryption = "WPA" | "WEP" | "nopass";

export interface QrFields {
  content: string;
  wifiSsid: string;
  wifiPass: string;
  wifiEnc: WifiEncryption;
  wifiHidden?: boolean;
  cardName: string;
  cardPhone: string;
  cardEmail: string;
}

/** The Wi-Fi QR format requires \ ; , : and " to be backslash-escaped. */
export const escapeWifi = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");

/** vCard 3.0 text escaping. */
const escapeVcard = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");

export function buildQrPayload(type: QrContentType, f: QrFields): string {
  switch (type) {
    case "url":
    case "text":
      return f.content;
    case "wifi": {
      if (!f.wifiSsid) return "";
      const pass = f.wifiEnc === "nopass" ? "" : `P:${escapeWifi(f.wifiPass)};`;
      return `WIFI:T:${f.wifiEnc};S:${escapeWifi(f.wifiSsid)};${pass}${f.wifiHidden ? "H:true;" : ""};`;
    }
    case "vcard": {
      if (!f.cardName && !f.cardPhone && !f.cardEmail) return "";
      const lines = ["BEGIN:VCARD", "VERSION:3.0", `FN:${escapeVcard(f.cardName)}`, `N:${escapeVcard(f.cardName)};;;;`];
      if (f.cardPhone) lines.push(`TEL;TYPE=CELL:${f.cardPhone.replace(/[^\d+]/g, "")}`);
      if (f.cardEmail) lines.push(`EMAIL:${escapeVcard(f.cardEmail)}`);
      lines.push("END:VCARD");
      return lines.join("\r\n");
    }
    case "email":
      return f.content ? `mailto:${f.content.trim()}` : "";
    case "phone":
      return f.content ? `tel:${f.content.replace(/[^\d+]/g, "")}` : "";
    default:
      return f.content;
  }
}
