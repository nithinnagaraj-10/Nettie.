import type { ToolCategory } from "@/lib/tools-registry";

/**
 * Hindi and Kannada landing pages for every tool, so people searching in their own
 * language ("PDF जोड़ें", "PDF ಸೇರಿಸಿ") find the right tool. The tool workspaces themselves
 * are shared with the English pages.
 */
export const LOCALES = ["hi", "kn"] as const;
export type Locale = (typeof LOCALES)[number];

export function isLocale(v: string): v is Locale {
  return (LOCALES as readonly string[]).includes(v);
}

export interface ToolCopy {
  name: string;
  description: string;
  privacyNote?: string;
}

export interface LocaleStrings {
  langName: string; // in its own script
  htmlLang: string;
  eyebrow: string;
  heroTitle: string;
  heroText: string;
  home: string;
  allTools: string;
  openTool: string;
  howTo: (name: string) => string;
  faqTitle: string;
  related: string;
  privacyNote: string;
  localNote: string;
  englishUiNote: string;
  titleSuffix: string;
  descriptionSuffix: string;
  categories: Record<ToolCategory, string>;
  steps: Record<ToolCategory, string[]>;
  faqs: (name: string) => { question: string; answer: string }[];
  homeTitle: string;
  homeDescription: string;
  tools: Record<string, ToolCopy>;
}

const hi: LocaleStrings = {
  langName: "हिन्दी",
  htmlLang: "hi",
  eyebrow: "छोटे काम, आसान हल।",
  heroTitle: "रोज़ के डिजिटल काम के लिए आसान टूल।",
  heroText: "PDF, फ़ोटो, QR कोड, टेक्स्ट और कैलकुलेटर — मुफ़्त, बिना साइन-अप, और आपकी फ़ाइलें आपके डिवाइस से बाहर नहीं जातीं।",
  home: "होम",
  allTools: "सभी टूल",
  openTool: "टूल खोलें",
  howTo: (name) => `${name} कैसे इस्तेमाल करें`,
  faqTitle: "अक्सर पूछे जाने वाले सवाल",
  related: "मिलते-जुलते टूल",
  privacyNote: "सब कुछ आपके ब्राउज़र में होता है। आपकी फ़ाइलें किसी सर्वर पर अपलोड नहीं होतीं।",
  localNote: "आपके ब्राउज़र में चलता है। फ़ाइलें आपके डिवाइस पर ही रहती हैं।",
  englishUiNote: "टूल के बटन फ़िलहाल अंग्रेज़ी में हैं।",
  titleSuffix: "मुफ़्त और सुरक्षित",
  descriptionSuffix: "फ़ाइल अपलोड नहीं होती — सब कुछ आपके ब्राउज़र में होता है। मुफ़्त, बिना साइन-अप।",
  homeTitle: "मुफ़्त ऑनलाइन टूल — PDF, फ़ोटो, QR कोड और कैलकुलेटर",
  homeDescription:
    "PDF जोड़ें, PDF का साइज़ कम करें, फ़ोटो से PDF बनाएँ, QR कोड बनाएँ, GST और EMI निकालें — मुफ़्त, बिना साइन-अप, और आपकी फ़ाइलें अपलोड नहीं होतीं।",
  categories: {
    "pdf-documents": "PDF और दस्तावेज़",
    images: "इमेज और फ़ोटो",
    "qr-scanning": "QR कोड",
    text: "टेक्स्ट",
    calculators: "कैलकुलेटर",
    developer: "डेवलपर टूल",
  },
  steps: {
    "pdf-documents": ["अपनी फ़ाइल ऊपर वाले बॉक्स में डालें या क्लिक करके चुनें।", "ज़रूरत हो तो विकल्प बदलें।", "बटन दबाएँ और नई फ़ाइल डाउनलोड करें।"],
    images: ["अपनी फ़ोटो ऊपर वाले बॉक्स में डालें या क्लिक करके चुनें।", "क्वालिटी, साइज़ या फ़ॉर्मेट चुनें।", "नतीजा देखें और डाउनलोड करें।"],
    "qr-scanning": ["तय करें कि क्या करना है — टेक्स्ट लिखें, फ़ोटो चुनें या कैमरा खोलें।", "विकल्प बदलें।", "नतीजा कॉपी या डाउनलोड करें।"],
    text: ["अपना टेक्स्ट बॉक्स में लिखें या पेस्ट करें।", "नतीजे तुरंत दिखते हैं।", "नतीजा कॉपी करें।"],
    calculators: ["अपनी संख्याएँ डालें।", "नतीजा तुरंत दिखता है।", "अलग-अलग विकल्पों की तुलना के लिए संख्याएँ बदलें।"],
    developer: ["अपना डेटा एडिटर में पेस्ट करें।", "विकल्प चुनें।", "फ़ॉर्मेट किया हुआ नतीजा कॉपी या डाउनलोड करें।"],
  },
  faqs: (name) => [
    { question: "क्या मेरी फ़ाइल किसी सर्वर पर अपलोड होती है?", answer: `नहीं। ${name} पूरी तरह आपके ब्राउज़र में चलता है, इसलिए आपकी फ़ाइलें और जानकारी आपके डिवाइस से बाहर नहीं जातीं।` },
    { question: "क्या यह मुफ़्त है?", answer: "हाँ, पूरी तरह मुफ़्त। न कोई साइन-अप, न वॉटरमार्क, न विज्ञापन।" },
    { question: "क्या यह मोबाइल पर चलता है?", answer: "हाँ, यह फ़ोन, टैबलेट और कंप्यूटर के किसी भी आधुनिक ब्राउज़र में चलता है।" },
  ],
  tools: {
    "merge-pdf": { name: "PDF जोड़ें", description: "कई PDF फ़ाइलों को अपनी पसंद के क्रम में एक PDF में जोड़ें।" },
    "split-pdf": { name: "PDF अलग करें", description: "PDF से चुने हुए पेज या पेज-रेंज अलग निकालें।" },
    "compress-pdf": { name: "PDF का साइज़ कम करें", description: "क्वालिटी बनाए रखते हुए PDF फ़ाइल का साइज़ घटाएँ।" },
    "pdf-to-word": { name: "PDF से Word", description: "PDF को एडिट करने लायक Word (.docx) फ़ाइल में बदलें।" },
    "word-to-pdf": { name: "Word से PDF", description: "Word (.docx) फ़ाइल को PDF में बदलें — हिंदी टेक्स्ट के साथ।" },
    "image-to-pdf": { name: "फ़ोटो से PDF", description: "JPG, PNG और WebP तस्वीरों को एक PDF में बदलें।" },
    "pdf-to-jpg": { name: "PDF से JPG", description: "PDF के हर पेज को JPG या PNG इमेज में बदलें।" },
    "jpg-to-pdf": { name: "JPG से PDF", description: "JPG तस्वीरों को तुरंत PDF में बदलें।" },
    "image-compressor": { name: "इमेज का साइज़ कम करें", description: "JPG, PNG और WebP इमेज का फ़ाइल साइज़ घटाएँ।" },
    "image-resizer": { name: "इमेज का आकार बदलें", description: "फ़ोटो की चौड़ाई और ऊँचाई पिक्सेल या प्रतिशत में बदलें।" },
    "background-remover": { name: "बैकग्राउंड हटाएँ", description: "सादे बैकग्राउंड वाली फ़ोटो, लोगो और हस्ताक्षर से बैकग्राउंड हटाकर ट्रांसपेरेंट PNG बनाएँ।" },
    "qr-generator": { name: "QR कोड बनाएँ", description: "लिंक, टेक्स्ट, Wi-Fi, संपर्क, ईमेल या फ़ोन नंबर के लिए QR कोड बनाएँ।" },
    "qr-scanner": { name: "QR कोड स्कैन करें", description: "कैमरे या फ़ोटो से QR कोड पढ़ें।" },
    "word-counter": { name: "शब्द गिनें", description: "शब्द, अक्षर, वाक्य और पढ़ने का समय गिनें।" },
    "plagiarism-checker": { name: "प्लेजरिज़्म चेकर", description: "अपनी प्रोजेक्ट रिपोर्ट अपलोड करें — यह Wikipedia और लाखों रिसर्च पेपर से अपने-आप मिलान करके समानता प्रतिशत और हर मिलता-जुलता हिस्सा दिखाता है।", privacyNote: "आपकी रिपोर्ट आपके डिवाइस पर ही रहती है। स्रोत ढूँढने के लिए उसके छोटे वाक्यांश (8 शब्द) Wikipedia और OpenAlex पर खोजे जाते हैं; मिलान आपके ब्राउज़र में होता है।" },
    "text-formatter": { name: "टेक्स्ट फ़ॉर्मेटर", description: "टेक्स्ट को बड़े या छोटे अक्षरों में बदलें और फ़ालतू स्पेस हटाएँ।" },
    "gst-calculator": { name: "GST कैलकुलेटर", description: "किसी भी रकम पर GST जोड़ें या हटाएँ, CGST और SGST के साथ।" },
    "emi-calculator": { name: "EMI कैलकुलेटर", description: "होम, कार या पर्सनल लोन की मासिक EMI और कुल ब्याज जानें।" },
    "percentage-calculator": { name: "प्रतिशत कैलकुलेटर", description: "प्रतिशत, अनुपात और बढ़त-घटत आसानी से निकालें।" },
    "age-calculator": { name: "उम्र कैलकुलेटर", description: "जन्मतिथि से अपनी सटीक उम्र साल, महीने और दिनों में जानें।" },
    "unit-converter": { name: "यूनिट कन्वर्टर", description: "लंबाई, वज़न, तापमान और दूसरी इकाइयाँ बदलें।" },
    "json-formatter": { name: "JSON फ़ॉर्मेटर", description: "JSON को साफ़-सुथरे रूप में फ़ॉर्मेट करें, जाँचें और छोटा करें।" },
    "json-to-csv": { name: "JSON से CSV", description: "JSON डेटा को Excel में खुलने वाली CSV फ़ाइल में बदलें।" },
    "sql-formatter": { name: "SQL फ़ॉर्मेटर", description: "SQL क्वेरी को पढ़ने में आसान रूप में फ़ॉर्मेट करें।" },
  },
};

const kn: LocaleStrings = {
  langName: "ಕನ್ನಡ",
  htmlLang: "kn",
  eyebrow: "ಸಣ್ಣ ಕೆಲಸ, ಸುಲಭ ಪರಿಹಾರ.",
  heroTitle: "ದಿನನಿತ್ಯದ ಡಿಜಿಟಲ್ ಕೆಲಸಗಳಿಗೆ ಸರಳ ಟೂಲ್‌ಗಳು.",
  heroText: "PDF, ಫೋಟೋ, QR ಕೋಡ್, ಪಠ್ಯ ಮತ್ತು ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ಗಳು — ಉಚಿತ, ಸೈನ್-ಅಪ್ ಇಲ್ಲದೆ, ಮತ್ತು ನಿಮ್ಮ ಫೈಲ್‌ಗಳು ನಿಮ್ಮ ಸಾಧನದಿಂದ ಹೊರಗೆ ಹೋಗುವುದಿಲ್ಲ.",
  home: "ಮುಖಪುಟ",
  allTools: "ಎಲ್ಲಾ ಟೂಲ್‌ಗಳು",
  openTool: "ಟೂಲ್ ತೆರೆಯಿರಿ",
  howTo: (name) => `${name} ಬಳಸುವುದು ಹೇಗೆ`,
  faqTitle: "ಪದೇ ಪದೇ ಕೇಳುವ ಪ್ರಶ್ನೆಗಳು",
  related: "ಸಂಬಂಧಿತ ಟೂಲ್‌ಗಳು",
  privacyNote: "ಎಲ್ಲವೂ ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ನಡೆಯುತ್ತದೆ. ನಿಮ್ಮ ಫೈಲ್‌ಗಳು ಯಾವುದೇ ಸರ್ವರ್‌ಗೆ ಅಪ್‌ಲೋಡ್ ಆಗುವುದಿಲ್ಲ.",
  localNote: "ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ಕೆಲಸ ಮಾಡುತ್ತದೆ. ಫೈಲ್‌ಗಳು ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ಇರುತ್ತವೆ.",
  englishUiNote: "ಟೂಲ್‌ನ ಬಟನ್‌ಗಳು ಸದ್ಯಕ್ಕೆ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿವೆ.",
  titleSuffix: "ಉಚಿತ ಮತ್ತು ಸುರಕ್ಷಿತ",
  descriptionSuffix: "ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಆಗುವುದಿಲ್ಲ — ಎಲ್ಲವೂ ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲೇ. ಉಚಿತ, ಸೈನ್-ಅಪ್ ಬೇಕಿಲ್ಲ.",
  homeTitle: "ಉಚಿತ ಆನ್‌ಲೈನ್ ಟೂಲ್‌ಗಳು — PDF, ಫೋಟೋ, QR ಕೋಡ್ ಮತ್ತು ಕ್ಯಾಲ್ಕುಲೇಟರ್",
  homeDescription:
    "PDF ಸೇರಿಸಿ, PDF ಗಾತ್ರ ಕಡಿಮೆ ಮಾಡಿ, ಫೋಟೋದಿಂದ PDF ಮಾಡಿ, QR ಕೋಡ್ ರಚಿಸಿ, GST ಮತ್ತು EMI ಲೆಕ್ಕಹಾಕಿ — ಉಚಿತ, ಸೈನ್-ಅಪ್ ಇಲ್ಲದೆ, ನಿಮ್ಮ ಫೈಲ್‌ಗಳು ಅಪ್‌ಲೋಡ್ ಆಗುವುದಿಲ್ಲ.",
  categories: {
    "pdf-documents": "PDF ಮತ್ತು ದಾಖಲೆಗಳು",
    images: "ಚಿತ್ರಗಳು ಮತ್ತು ಫೋಟೋಗಳು",
    "qr-scanning": "QR ಕೋಡ್",
    text: "ಪಠ್ಯ",
    calculators: "ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ಗಳು",
    developer: "ಡೆವಲಪರ್ ಟೂಲ್‌ಗಳು",
  },
  steps: {
    "pdf-documents": ["ನಿಮ್ಮ ಫೈಲ್ ಅನ್ನು ಮೇಲಿನ ಬಾಕ್ಸ್‌ಗೆ ಹಾಕಿ ಅಥವಾ ಕ್ಲಿಕ್ ಮಾಡಿ ಆಯ್ಕೆಮಾಡಿ.", "ಬೇಕಿದ್ದರೆ ಆಯ್ಕೆಗಳನ್ನು ಬದಲಿಸಿ.", "ಬಟನ್ ಒತ್ತಿ ಮತ್ತು ಹೊಸ ಫೈಲ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ."],
    images: ["ನಿಮ್ಮ ಫೋಟೋವನ್ನು ಮೇಲಿನ ಬಾಕ್ಸ್‌ಗೆ ಹಾಕಿ ಅಥವಾ ಕ್ಲಿಕ್ ಮಾಡಿ ಆಯ್ಕೆಮಾಡಿ.", "ಗುಣಮಟ್ಟ, ಅಳತೆ ಅಥವಾ ಫಾರ್ಮ್ಯಾಟ್ ಆಯ್ಕೆಮಾಡಿ.", "ಫಲಿತಾಂಶ ನೋಡಿ ಮತ್ತು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ."],
    "qr-scanning": ["ಏನು ಮಾಡಬೇಕೆಂದು ಆಯ್ಕೆಮಾಡಿ — ಪಠ್ಯ ಬರೆಯಿರಿ, ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಕ್ಯಾಮೆರಾ ತೆರೆಯಿರಿ.", "ಆಯ್ಕೆಗಳನ್ನು ಬದಲಿಸಿ.", "ಫಲಿತಾಂಶವನ್ನು ಕಾಪಿ ಅಥವಾ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ."],
    text: ["ನಿಮ್ಮ ಪಠ್ಯವನ್ನು ಬಾಕ್ಸ್‌ನಲ್ಲಿ ಬರೆಯಿರಿ ಅಥವಾ ಪೇಸ್ಟ್ ಮಾಡಿ.", "ಫಲಿತಾಂಶ ತಕ್ಷಣ ಕಾಣಿಸುತ್ತದೆ.", "ಫಲಿತಾಂಶವನ್ನು ಕಾಪಿ ಮಾಡಿ."],
    calculators: ["ನಿಮ್ಮ ಸಂಖ್ಯೆಗಳನ್ನು ನಮೂದಿಸಿ.", "ಫಲಿತಾಂಶ ತಕ್ಷಣ ಕಾಣಿಸುತ್ತದೆ.", "ಬೇರೆ ಆಯ್ಕೆಗಳನ್ನು ಹೋಲಿಸಲು ಸಂಖ್ಯೆಗಳನ್ನು ಬದಲಿಸಿ."],
    developer: ["ನಿಮ್ಮ ಡೇಟಾವನ್ನು ಎಡಿಟರ್‌ನಲ್ಲಿ ಪೇಸ್ಟ್ ಮಾಡಿ.", "ಆಯ್ಕೆಗಳನ್ನು ಆರಿಸಿ.", "ಫಾರ್ಮ್ಯಾಟ್ ಆದ ಫಲಿತಾಂಶವನ್ನು ಕಾಪಿ ಅಥವಾ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ."],
  },
  faqs: (name) => [
    { question: "ನನ್ನ ಫೈಲ್ ಯಾವುದಾದರೂ ಸರ್ವರ್‌ಗೆ ಅಪ್‌ಲೋಡ್ ಆಗುತ್ತದೆಯೇ?", answer: `ಇಲ್ಲ. ${name} ಸಂಪೂರ್ಣವಾಗಿ ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ಕೆಲಸ ಮಾಡುತ್ತದೆ, ಆದ್ದರಿಂದ ನಿಮ್ಮ ಫೈಲ್‌ಗಳು ಮತ್ತು ಮಾಹಿತಿ ನಿಮ್ಮ ಸಾಧನದಿಂದ ಹೊರಗೆ ಹೋಗುವುದಿಲ್ಲ.` },
    { question: "ಇದು ಉಚಿತವೇ?", answer: "ಹೌದು, ಸಂಪೂರ್ಣ ಉಚಿತ. ಸೈನ್-ಅಪ್, ವಾಟರ್‌ಮಾರ್ಕ್ ಅಥವಾ ಜಾಹೀರಾತು ಇಲ್ಲ." },
    { question: "ಇದು ಮೊಬೈಲ್‌ನಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತದೆಯೇ?", answer: "ಹೌದು, ಫೋನ್, ಟ್ಯಾಬ್ಲೆಟ್ ಮತ್ತು ಕಂಪ್ಯೂಟರ್‌ನ ಯಾವುದೇ ಆಧುನಿಕ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತದೆ." },
  ],
  tools: {
    "merge-pdf": { name: "PDF ಸೇರಿಸಿ", description: "ಹಲವು PDF ಫೈಲ್‌ಗಳನ್ನು ನಿಮಗೆ ಬೇಕಾದ ಕ್ರಮದಲ್ಲಿ ಒಂದೇ PDF ಆಗಿ ಸೇರಿಸಿ." },
    "split-pdf": { name: "PDF ಬೇರ್ಪಡಿಸಿ", description: "PDF ನಿಂದ ಬೇಕಾದ ಪುಟಗಳು ಅಥವಾ ಪುಟಗಳ ಶ್ರೇಣಿಯನ್ನು ಬೇರ್ಪಡಿಸಿ." },
    "compress-pdf": { name: "PDF ಗಾತ್ರ ಕಡಿಮೆ ಮಾಡಿ", description: "ಗುಣಮಟ್ಟ ಉಳಿಸಿಕೊಂಡು PDF ಫೈಲ್‌ನ ಗಾತ್ರ ಕಡಿಮೆ ಮಾಡಿ." },
    "pdf-to-word": { name: "PDF ನಿಂದ Word", description: "PDF ಅನ್ನು ಸಂಪಾದಿಸಬಹುದಾದ Word (.docx) ಫೈಲ್ ಆಗಿ ಪರಿವರ್ತಿಸಿ." },
    "word-to-pdf": { name: "Word ನಿಂದ PDF", description: "Word (.docx) ಫೈಲ್ ಅನ್ನು PDF ಆಗಿ ಪರಿವರ್ತಿಸಿ — ಕನ್ನಡ ಅಕ್ಷರಗಳ ಸಹಿತ." },
    "image-to-pdf": { name: "ಫೋಟೋದಿಂದ PDF", description: "JPG, PNG ಮತ್ತು WebP ಚಿತ್ರಗಳನ್ನು ಒಂದೇ PDF ಆಗಿ ಪರಿವರ್ತಿಸಿ." },
    "pdf-to-jpg": { name: "PDF ನಿಂದ JPG", description: "PDF ನ ಪ್ರತಿ ಪುಟವನ್ನು JPG ಅಥವಾ PNG ಚಿತ್ರವಾಗಿ ಪರಿವರ್ತಿಸಿ." },
    "jpg-to-pdf": { name: "JPG ನಿಂದ PDF", description: "JPG ಫೋಟೋಗಳನ್ನು ತಕ್ಷಣ PDF ಆಗಿ ಪರಿವರ್ತಿಸಿ." },
    "image-compressor": { name: "ಚಿತ್ರದ ಗಾತ್ರ ಕುಗ್ಗಿಸಿ", description: "JPG, PNG ಮತ್ತು WebP ಚಿತ್ರಗಳ ಫೈಲ್ ಗಾತ್ರ ಕಡಿಮೆ ಮಾಡಿ." },
    "image-resizer": { name: "ಚಿತ್ರದ ಅಳತೆ ಬದಲಿಸಿ", description: "ಫೋಟೋದ ಅಗಲ ಮತ್ತು ಎತ್ತರವನ್ನು ಪಿಕ್ಸೆಲ್ ಅಥವಾ ಶೇಕಡಾವಾರು ಬದಲಿಸಿ." },
    "background-remover": { name: "ಹಿನ್ನೆಲೆ ತೆಗೆಯಿರಿ", description: "ಸರಳ ಹಿನ್ನೆಲೆಯ ಫೋಟೋ, ಲೋಗೋ ಮತ್ತು ಸಹಿಗಳಿಂದ ಹಿನ್ನೆಲೆ ತೆಗೆದು ಪಾರದರ್ಶಕ PNG ಮಾಡಿ." },
    "qr-generator": { name: "QR ಕೋಡ್ ರಚಿಸಿ", description: "ಲಿಂಕ್, ಪಠ್ಯ, Wi-Fi, ಸಂಪರ್ಕ, ಇಮೇಲ್ ಅಥವಾ ಫೋನ್ ಸಂಖ್ಯೆಗೆ QR ಕೋಡ್ ರಚಿಸಿ." },
    "qr-scanner": { name: "QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ", description: "ಕ್ಯಾಮೆರಾ ಅಥವಾ ಫೋಟೋದಿಂದ QR ಕೋಡ್ ಓದಿ." },
    "word-counter": { name: "ಪದಗಳ ಎಣಿಕೆ", description: "ಪದಗಳು, ಅಕ್ಷರಗಳು, ವಾಕ್ಯಗಳು ಮತ್ತು ಓದುವ ಸಮಯವನ್ನು ಎಣಿಸಿ." },
    "plagiarism-checker": { name: "ಕೃತಿಚೌರ್ಯ ಪರೀಕ್ಷಕ", description: "ನಿಮ್ಮ ಪ್ರಾಜೆಕ್ಟ್ ವರದಿಯನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ — ಇದು Wikipedia ಮತ್ತು ಲಕ್ಷಾಂತರ ಸಂಶೋಧನಾ ಪ್ರಬಂಧಗಳೊಂದಿಗೆ ತಾನಾಗಿಯೇ ಹೋಲಿಸಿ ಹೋಲಿಕೆಯ ಶೇಕಡಾವಾರು ಮತ್ತು ಪ್ರತಿಯೊಂದು ಹೊಂದಿಕೆಯನ್ನು ತೋರಿಸುತ್ತದೆ.", privacyNote: "ನಿಮ್ಮ ವರದಿ ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ಇರುತ್ತದೆ. ಮೂಲಗಳನ್ನು ಹುಡುಕಲು ಅದರ ಸಣ್ಣ ವಾಕ್ಯಾಂಶಗಳನ್ನು (8 ಪದಗಳು) Wikipedia ಮತ್ತು OpenAlex ನಲ್ಲಿ ಹುಡುಕಲಾಗುತ್ತದೆ; ಹೋಲಿಕೆ ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ನಡೆಯುತ್ತದೆ." },
    "text-formatter": { name: "ಪಠ್ಯ ಫಾರ್ಮ್ಯಾಟರ್", description: "ಪಠ್ಯವನ್ನು ದೊಡ್ಡ ಅಥವಾ ಸಣ್ಣ ಅಕ್ಷರಗಳಿಗೆ ಬದಲಿಸಿ ಮತ್ತು ಹೆಚ್ಚುವರಿ ಖಾಲಿ ಜಾಗ ತೆಗೆಯಿರಿ." },
    "gst-calculator": { name: "GST ಕ್ಯಾಲ್ಕುಲೇಟರ್", description: "ಯಾವುದೇ ಮೊತ್ತಕ್ಕೆ GST ಸೇರಿಸಿ ಅಥವಾ ತೆಗೆಯಿರಿ, CGST ಮತ್ತು SGST ವಿವರದೊಂದಿಗೆ." },
    "emi-calculator": { name: "EMI ಕ್ಯಾಲ್ಕುಲೇಟರ್", description: "ಗೃಹ, ವಾಹನ ಅಥವಾ ವೈಯಕ್ತಿಕ ಸಾಲದ ಮಾಸಿಕ EMI ಮತ್ತು ಒಟ್ಟು ಬಡ್ಡಿ ತಿಳಿಯಿರಿ." },
    "percentage-calculator": { name: "ಶೇಕಡಾವಾರು ಕ್ಯಾಲ್ಕುಲೇಟರ್", description: "ಶೇಕಡಾವಾರು, ಅನುಪಾತ ಮತ್ತು ಏರಿಕೆ-ಇಳಿಕೆಯನ್ನು ಸುಲಭವಾಗಿ ಲೆಕ್ಕಹಾಕಿ." },
    "age-calculator": { name: "ವಯಸ್ಸು ಕ್ಯಾಲ್ಕುಲೇಟರ್", description: "ಹುಟ್ಟಿದ ದಿನಾಂಕದಿಂದ ನಿಖರ ವಯಸ್ಸನ್ನು ವರ್ಷ, ತಿಂಗಳು ಮತ್ತು ದಿನಗಳಲ್ಲಿ ತಿಳಿಯಿರಿ." },
    "unit-converter": { name: "ಯೂನಿಟ್ ಪರಿವರ್ತಕ", description: "ಉದ್ದ, ತೂಕ, ತಾಪಮಾನ ಮತ್ತು ಇತರ ಘಟಕಗಳನ್ನು ಪರಿವರ್ತಿಸಿ." },
    "json-formatter": { name: "JSON ಫಾರ್ಮ್ಯಾಟರ್", description: "JSON ಅನ್ನು ಓದಲು ಸುಲಭವಾಗುವಂತೆ ಫಾರ್ಮ್ಯಾಟ್ ಮಾಡಿ, ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಕುಗ್ಗಿಸಿ." },
    "json-to-csv": { name: "JSON ನಿಂದ CSV", description: "JSON ಡೇಟಾವನ್ನು Excel ನಲ್ಲಿ ತೆರೆಯಬಹುದಾದ CSV ಫೈಲ್ ಆಗಿ ಪರಿವರ್ತಿಸಿ." },
    "sql-formatter": { name: "SQL ಫಾರ್ಮ್ಯಾಟರ್", description: "SQL ಕ್ವೆರಿಗಳನ್ನು ಓದಲು ಸುಲಭವಾಗುವಂತೆ ಫಾರ್ಮ್ಯಾಟ್ ಮಾಡಿ." },
  },
};

export const STRINGS: Record<Locale, LocaleStrings> = { hi, kn };

/** hreflang alternates for a path that exists in all languages ("" for home, "/tools/x" for tools). */
export function languageAlternates(path: string) {
  return {
    en: path || "/",
    hi: `/hi${path}`,
    kn: `/kn${path}`,
    "x-default": path || "/",
  };
}
