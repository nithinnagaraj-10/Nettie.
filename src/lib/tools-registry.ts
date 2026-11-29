export type ProcessingMode = "local" | "local-first" | "server";

export type ToolCategory =
  | "ai"
  | "pdf-documents"
  | "images"
  | "qr-scanning"
  | "text"
  | "calculators"
  | "developer";

export interface ToolFAQ {
  question: string;
  answer: string;
}

export interface ToolMetadata {
  id: string;
  slug: string;
  name: string;
  category: ToolCategory;
  description: string;
  popular?: boolean;
  iconName: string;
  processingMode: ProcessingMode;
  privacyModeLabel: string;
  supportedFormats?: string[];
  maxFileSizeMB?: number;
  seoTitle: string;
  seoDescription: string;
  faqs: ToolFAQ[];
  relatedSlugs: string[];
}

export const CATEGORY_MAP: Record<
  ToolCategory,
  { name: string; description: string; icon: string }
> = {
  ai: {
    name: "AI Tools",
    description: "Translate whole documents and understand any link, in your language.",
    icon: "Sparkles",
  },
  "pdf-documents": {
    name: "PDF & Documents",
    description: "Merge, split, compress, and convert document files securely in your browser.",
    icon: "FileText",
  },
  images: {
    name: "Images & Media",
    description: "Compress, resize, format, and process images without quality loss.",
    icon: "Image",
  },
  "qr-scanning": {
    name: "QR & Barcodes",
    description: "Generate dynamic QR codes and scan codes securely with local processing.",
    icon: "QrCode",
  },
  text: {
    name: "Text & Writing",
    description: "Word counter, readability stats, text formatters, and line sanitizers.",
    icon: "Type",
  },
  calculators: {
    name: "Calculators & Finance",
    description: "Region-aware tax tools, EMI loan calculators, percentage, and age tools.",
    icon: "Calculator",
  },
  developer: {
    name: "Developer Tools",
    description: "JSON formatters, CSV converters, SQL beautifiers, and code tools.",
    icon: "Code",
  },
};

export const TOOLS_REGISTRY: ToolMetadata[] = [
  // --- AI ---
  {
    id: "translate",
    slug: "translate",
    name: "Translate",
    category: "ai",
    description: "Translate PDFs, Word files, scans and photos into 60+ languages — with layout and formatting kept.",
    popular: true,
    iconName: "Languages",
    processingMode: "server",
    privacyModeLabel: "AI on our server · files not stored",
    supportedFormats: [".pdf", ".docx", ".txt", ".md", ".jpg", ".png", ".webp"],
    maxFileSizeMB: 50,
    seoTitle: "AI Document Translator — PDF, Word & Scans in 60+ Languages",
    seoDescription:
      "Translate whole documents with professional, context-aware AI. Keeps layout and formatting, reads scanned PDFs and photos, and supports Kannada, Hindi, Tamil, Telugu and all major Indian languages.",
    faqs: [
      {
        question: "How is this different from ordinary machine translation?",
        answer:
          "Before translating, the AI reads a sample of your whole document to learn its subject, tone and key terms, and builds a glossary so the same term is translated the same way everywhere. Each part is then translated with the text around it as context, so sentences read naturally instead of word by word.",
      },
      {
        question: "Will my formatting be kept?",
        answer:
          "For Word files, yes — only the words are replaced, so styles, fonts, tables, images, headers and footers stay exactly as they were. For text-based PDFs, “Keep original layout” writes the translation onto the original pages (text is shrunk to fit if the translation is longer). Scanned pages and photos are rebuilt in a clean, professional layout.",
      },
      {
        question: "Can it read scanned documents and handwriting?",
        answer:
          "Yes. Pages without a text layer are read by an AI vision model, which handles printed text very well and neat handwriting reasonably well. You'll see a warning on pages that were hard to read.",
      },
      {
        question: "Are my files uploaded and stored?",
        answer:
          "Text is extracted in your browser; only the text (and page images for scans) is sent over an encrypted connection to the AI service for translation. We don't store any of it, and your translated files are built in your browser. Don't use it for documents you aren't allowed to share with a third-party service.",
      },
      {
        question: "Which languages are supported?",
        answer:
          "60+ languages including all 22 scheduled Indian languages (Kannada, Hindi, Tamil, Telugu, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Urdu and more), plus Tulu and major world languages. The source language is detected automatically.",
      },
    ],
    relatedSlugs: ["understand", "pdf-to-word", "word-to-pdf"],
  },
  {
    id: "understand",
    slug: "understand",
    name: "Understand",
    category: "ai",
    description: "Paste any link — news, article, research paper or YouTube video — and get a clear explanation in your language.",
    popular: true,
    iconName: "Lightbulb",
    processingMode: "server",
    privacyModeLabel: "AI on our server · nothing stored",
    seoTitle: "Understand Any Link — AI Summary & Explanation in Your Language",
    seoDescription:
      "Paste a news article, website, research paper or YouTube video and get a clear summary, key points, names, dates and figures — explained in Kannada, Hindi, Tamil or 60+ other languages.",
    faqs: [
      {
        question: "Does it really read the whole content?",
        answer:
          "Yes. It extracts the main text of the page (skipping menus and ads), the full text of PDFs and research papers, and the transcript of YouTube videos. Very long sources are read section by section before the final explanation is written.",
      },
      {
        question: "How does it handle YouTube videos?",
        answer:
          "It reads the video's captions or transcript. If a video has no captions, or YouTube blocks our server, it tells you instead of guessing from the title — and you can paste the transcript yourself.",
      },
      {
        question: "Can it make mistakes?",
        answer:
          "It's instructed to use only what's in the source and to flag opinions, unverified claims and missing parts, but AI can still misread things. For important decisions, check the original — there's a link to it on every result.",
      },
      {
        question: "Why didn't a link work?",
        answer:
          "Pages behind a login or paywall, or sites that block automated access, can't be read. Copy the text from your browser and use “Paste text” instead.",
      },
    ],
    relatedSlugs: ["translate", "word-counter", "text-formatter"],
  },

  // --- PDF & DOCUMENTS ---
  {
    id: "merge-pdf",
    slug: "merge-pdf",
    name: "Merge PDF",
    category: "pdf-documents",
    description: "Combine multiple PDF files into one clean document in your chosen order.",
    popular: true,
    iconName: "Combine",
    processingMode: "local",
    privacyModeLabel: "100% Local Browser Processing",
    supportedFormats: [".pdf"],
    maxFileSizeMB: 100,
    seoTitle: "Merge PDF Files Online — Free & 100% Private",
    seoDescription: "Combine multiple PDF documents into a single file directly inside your browser. No files are uploaded to any server.",
    faqs: [
      {
        question: "Is my PDF uploaded to a server?",
        answer: "No. Merge PDF runs 100% locally in your web browser using pdf-lib. Your files never leave your device."
      },
      {
        question: "Can I reorder PDF pages before merging?",
        answer: "Yes, you can drag and drop your uploaded files to set the exact page sequence."
      }
    ],
    relatedSlugs: ["split-pdf", "compress-pdf", "image-to-pdf"]
  },
  {
    id: "split-pdf",
    slug: "split-pdf",
    name: "Split PDF",
    category: "pdf-documents",
    description: "Extract individual pages or specified page ranges from any PDF document.",
    popular: true,
    iconName: "Scissors",
    processingMode: "local",
    privacyModeLabel: "100% Local Browser Processing",
    supportedFormats: [".pdf"],
    maxFileSizeMB: 100,
    seoTitle: "Split PDF Pages Online — Private & Fast",
    seoDescription: "Separate pages from your PDF file or extract specific ranges directly on your device with complete privacy.",
    faqs: [
      {
        question: "How do page ranges work?",
        answer: "You can type specific page numbers or ranges (e.g. 1-3, 5, 8-10) to extract custom PDF segments."
      }
    ],
    relatedSlugs: ["merge-pdf", "compress-pdf", "pdf-to-jpg"]
  },
  {
    id: "compress-pdf",
    slug: "compress-pdf",
    name: "Compress PDF",
    category: "pdf-documents",
    description: "Reduce PDF file size while maintaining visual document quality.",
    popular: true,
    iconName: "Minimize2",
    processingMode: "local",
    privacyModeLabel: "100% Local Browser Processing",
    supportedFormats: [".pdf"],
    maxFileSizeMB: 50,
    seoTitle: "Compress PDF Online — Reduce File Size Privately",
    seoDescription: "Shrink large PDF documents directly inside your browser. Fast, free, and completely local.",
    faqs: [
      {
        question: "Does compressing a PDF reduce text clarity?",
        answer: "Not with the default \"Lossless\" mode: it optimises the file's internal structure and keeps text selectable and searchable. The \"Strong\" and \"Maximum\" modes turn each page into an image to save more space, which makes text non-selectable — the tool tells you which mode you used and never gives you a file larger than your original."
      }
    ],
    relatedSlugs: ["merge-pdf", "image-compressor"]
  },
  {
    id: "pdf-to-word",
    slug: "pdf-to-word",
    name: "PDF to Word",
    category: "pdf-documents",
    description: "Convert PDF documents into editable Word (.docx) files.",
    popular: true,
    iconName: "FileOutput",
    processingMode: "local",
    privacyModeLabel: "100% Local Browser Processing",
    supportedFormats: [".pdf"],
    maxFileSizeMB: 30,
    seoTitle: "Convert PDF to Word (.docx) Online",
    seoDescription: "Transform PDF text and formatting into editable Microsoft Word documents locally in your browser.",
    faqs: [
      {
        question: "Will my document layout be preserved?",
        answer: "Text, line breaks, page breaks, and larger headings are carried over into an editable .docx. Complex layouts, columns, tables, and images are not reproduced, and scanned (image-only) PDFs have no text to extract."
      }
    ],
    relatedSlugs: ["word-to-pdf", "pdf-to-jpg"]
  },
  {
    id: "word-to-pdf",
    slug: "word-to-pdf",
    name: "Word to PDF",
    category: "pdf-documents",
    description: "Convert DOCX Word documents into standard PDF files.",
    popular: false,
    iconName: "FileCheck",
    processingMode: "local",
    privacyModeLabel: "100% Local Browser Processing",
    supportedFormats: [".docx"],
    maxFileSizeMB: 30,
    seoTitle: "Convert Word (.docx) to PDF Online",
    seoDescription: "Turn Microsoft Word documents into clean, professional PDF files directly in your web browser.",
    faqs: [
      {
        question: "Do I need Microsoft Word installed?",
        answer: "No. The document is parsed and rendered right inside your web browser. Headings, paragraphs, bold/italic text, lists, images and table text are kept, and text in any language (including Hindi and other Indian scripts) is supported. Exact page layout, columns, and fonts may differ from Word."
      }
    ],
    relatedSlugs: ["pdf-to-word", "image-to-pdf"]
  },
  {
    id: "image-to-pdf",
    slug: "image-to-pdf",
    name: "Image to PDF",
    category: "pdf-documents",
    description: "Convert PNG, JPG, and WebP images into a single PDF document.",
    popular: true,
    iconName: "Images",
    processingMode: "local",
    privacyModeLabel: "100% Local Browser Processing",
    supportedFormats: [".jpg", ".jpeg", ".png", ".webp"],
    maxFileSizeMB: 50,
    seoTitle: "Convert Images (JPG, PNG) to PDF Online",
    seoDescription: "Turn images into clean PDF documents with custom margins, orientations, and page sizes.",
    faqs: [
      {
        question: "Can I combine multiple photos into one PDF?",
        answer: "Yes! You can upload multiple images, rearrange them, and export them as a multi-page PDF."
      }
    ],
    relatedSlugs: ["jpg-to-pdf", "pdf-to-jpg", "image-compressor"]
  },
  {
    id: "pdf-to-jpg",
    slug: "pdf-to-jpg",
    name: "PDF to JPG",
    category: "pdf-documents",
    description: "Extract PDF pages as high-resolution JPG or PNG image files.",
    popular: false,
    iconName: "FileImage",
    processingMode: "local",
    privacyModeLabel: "100% Local Browser Processing",
    supportedFormats: [".pdf"],
    maxFileSizeMB: 50,
    seoTitle: "Convert PDF Pages to JPG Images Online",
    seoDescription: "Render and download PDF pages as high-quality JPEG images locally in your browser.",
    faqs: [
      {
        question: "Can I download all pages at once?",
        answer: "Yes, you can download individual images or download a ZIP archive containing all extracted pages."
      }
    ],
    relatedSlugs: ["image-to-pdf", "split-pdf"]
  },
  {
    id: "jpg-to-pdf",
    slug: "jpg-to-pdf",
    name: "JPG to PDF",
    category: "pdf-documents",
    description: "Fast conversion of JPEG images to PDF files.",
    popular: false,
    iconName: "FileSpreadsheet",
    processingMode: "local",
    privacyModeLabel: "100% Local Browser Processing",
    supportedFormats: [".jpg", ".jpeg"],
    maxFileSizeMB: 50,
    seoTitle: "JPG to PDF Converter — Free & Private",
    seoDescription: "Convert JPG pictures into a PDF document instantly without uploading files.",
    faqs: [
      {
        question: "Is there any file limit?",
        answer: "Each image can be up to 50MB. Everything is processed on your device, so very large batches depend on your device's memory."
      }
    ],
    relatedSlugs: ["image-to-pdf", "image-resizer"]
  },

  // --- IMAGES ---
  {
    id: "image-compressor",
    slug: "image-compressor",
    name: "Image Compressor",
    category: "images",
    description: "Compress JPG, PNG, and WebP images with custom quality control.",
    popular: true,
    iconName: "Sliders",
    processingMode: "local",
    privacyModeLabel: "100% Local Canvas Processing",
    supportedFormats: [".jpg", ".jpeg", ".png", ".webp"],
    maxFileSizeMB: 25,
    seoTitle: "Compress JPG, PNG & WebP Images Online",
    seoDescription: "Reduce image file sizes up to 90% without losing visual clarity. Real-time preview and quality sliders.",
    faqs: [
      {
        question: "How does local image compression work?",
        answer: "Your browser decodes the image and re-encodes it with the HTML Canvas API at the quality you choose — entirely on your device."
      }
    ],
    relatedSlugs: ["image-resizer", "background-remover"]
  },
  {
    id: "image-resizer",
    slug: "image-resizer",
    name: "Image Resizer",
    category: "images",
    description: "Resize image dimensions (pixels or percentage) with aspect ratio locking.",
    popular: false,
    iconName: "Maximize",
    processingMode: "local",
    privacyModeLabel: "100% Local Canvas Processing",
    supportedFormats: [".jpg", ".jpeg", ".png", ".webp"],
    maxFileSizeMB: 25,
    seoTitle: "Resize Images Online — Custom Dimensions & Presets",
    seoDescription: "Resize image width and height in pixels or percent with instant aspect ratio control and social media presets.",
    faqs: [
      {
        question: "Can I convert format while resizing?",
        answer: "Yes, you can export resized images to PNG, JPG, or WebP formats."
      }
    ],
    relatedSlugs: ["image-compressor", "image-to-pdf"]
  },
  {
    id: "background-remover",
    slug: "background-remover",
    name: "Background Remover",
    category: "images",
    description: "Remove plain or solid-colour backgrounds (product shots, logos, signatures) to create transparent PNGs.",
    popular: true,
    iconName: "Sparkles",
    processingMode: "local",
    privacyModeLabel: "100% Local Canvas Processing",
    supportedFormats: [".jpg", ".jpeg", ".png", ".webp"],
    maxFileSizeMB: 15,
    seoTitle: "Remove Image Background Online — Transparent PNG",
    seoDescription: "Remove solid and studio backgrounds from product photos, logos and signatures in your browser. Free, private, no upload.",
    faqs: [
      {
        question: "Is my photo sent to third-party AI APIs?",
        answer: "No. The background is detected by colour from the image edges and removed right in your browser. It works best on plain or evenly lit backgrounds; busy scenes may need a dedicated AI tool."
      }
    ],
    relatedSlugs: ["image-compressor", "image-resizer"]
  },

  // --- QR & SCANNING ---
  {
    id: "qr-generator",
    slug: "qr-generator",
    name: "QR Code Generator",
    category: "qr-scanning",
    description: "Create custom QR codes for URLs, Wi-Fi passwords, contact cards, and text.",
    popular: true,
    iconName: "QrCode",
    processingMode: "local",
    privacyModeLabel: "100% Local Generation",
    seoTitle: "Free Custom QR Code Generator",
    seoDescription: "Generate vector SVG and PNG QR codes for websites, Wi-Fi networks, and contact cards. 100% private.",
    faqs: [
      {
        question: "Do generated QR codes expire?",
        answer: "No. Standard static QR codes store raw data directly inside the matrix and never expire."
      }
    ],
    relatedSlugs: ["qr-scanner", "text-formatter"]
  },
  {
    id: "qr-scanner",
    slug: "qr-scanner",
    name: "QR Code Scanner",
    category: "qr-scanning",
    description: "Scan QR codes from webcam camera or by uploading image files.",
    popular: false,
    iconName: "Scan",
    processingMode: "local",
    privacyModeLabel: "100% Local Camera Parsing",
    supportedFormats: [".jpg", ".jpeg", ".png", ".webp"],
    seoTitle: "Online QR Code Scanner — WebCam & Image Upload",
    seoDescription: "Scan QR codes instantly using your device camera or by dropping an image file. Camera access is strictly requested on demand.",
    faqs: [
      {
        question: "Is camera video recorded or sent to a server?",
        answer: "Never. Camera frames are processed locally frame-by-frame using HTML Canvas context and jsQR."
      }
    ],
    relatedSlugs: ["qr-generator", "word-counter"]
  },

  // --- TEXT TOOLS ---
  {
    id: "word-counter",
    slug: "word-counter",
    name: "Word Counter",
    category: "text",
    description: "Count words, characters, sentences, paragraphs, and estimated reading time.",
    popular: false,
    iconName: "FileText",
    processingMode: "local",
    privacyModeLabel: "100% Local Text Analytics",
    seoTitle: "Word Counter & Text Statistics Online",
    seoDescription: "Instant word count, character count, sentence length, reading time estimate, and top keyword density table.",
    faqs: [
      {
        question: "Is pasted text saved anywhere?",
        answer: "No. All calculation occurs directly in React state memory on your browser."
      }
    ],
    relatedSlugs: ["text-formatter", "json-formatter"]
  },
  {
    id: "text-formatter",
    slug: "text-formatter",
    name: "Text Formatter",
    category: "text",
    description: "Convert text cases, trim whitespace, deduplicate lines, and sort lists.",
    popular: false,
    iconName: "Type",
    processingMode: "local",
    privacyModeLabel: "100% Local Processing",
    seoTitle: "Online Text Case Converter & Sanitizer",
    seoDescription: "Convert uppercase, lowercase, Title Case, camelCase, remove duplicate lines, trim whitespace, and sort text.",
    faqs: [
      {
        question: "What case conversions are supported?",
        answer: "UPPERCASE, lowercase, Title Case, Sentence case, camelCase, kebab-case, and snake_case."
      }
    ],
    relatedSlugs: ["word-counter", "json-formatter"]
  },

  // --- CALCULATORS ---
  {
    id: "gst-calculator",
    slug: "gst-calculator",
    name: "GST / VAT Calculator",
    category: "calculators",
    description: "Calculate tax inclusive and tax exclusive GST/VAT amounts instantly.",
    popular: true,
    iconName: "Receipt",
    processingMode: "local",
    privacyModeLabel: "100% Local Calculation",
    seoTitle: "GST & VAT Calculator Online — Inclusive & Exclusive",
    seoDescription: "Calculate Goods and Services Tax (GST) or Value Added Tax (VAT) with customizable rates (5%, 12%, 18%, 28%) and CGST/SGST breakdowns.",
    faqs: [
      {
        question: "What is the difference between GST Inclusive and Exclusive?",
        answer: "GST Exclusive calculates tax added on top of base amount. GST Inclusive extracts the tax component already contained inside total price."
      }
    ],
    relatedSlugs: ["emi-calculator", "percentage-calculator"]
  },
  {
    id: "emi-calculator",
    slug: "emi-calculator",
    name: "EMI Loan Calculator",
    category: "calculators",
    description: "Calculate Equated Monthly Installments, total interest payable, and loan charts.",
    popular: true,
    iconName: "Landmark",
    processingMode: "local",
    privacyModeLabel: "100% Local Calculation",
    seoTitle: "EMI Loan Calculator — Home, Car & Personal Loans",
    seoDescription: "Calculate loan EMI payments, total interest cost, and visual payment breakdown schedule for home loans, car loans, and personal financing.",
    faqs: [
      {
        question: "What formula is used for EMI calculation?",
        answer: "We use the standard financial formula: EMI = [P x R x (1+R)^N]/[(1+R)^N-1] where P is Principal, R is monthly interest rate, and N is tenure in months."
      }
    ],
    relatedSlugs: ["gst-calculator", "percentage-calculator"]
  },
  {
    id: "percentage-calculator",
    slug: "percentage-calculator",
    name: "Percentage Calculator",
    category: "calculators",
    description: "Calculate percentages, percentage change, and relative proportions.",
    popular: false,
    iconName: "Percent",
    processingMode: "local",
    privacyModeLabel: "100% Local Calculation",
    seoTitle: "Percentage Calculator — Instant % Increase & Proportion",
    seoDescription: "Solve percentage problems: What is X% of Y, X is what percent of Y, and percentage increase/decrease calculations.",
    faqs: [
      {
        question: "Does it support negative percentage change?",
        answer: "Yes, it calculates both percentage increase and percentage decrease."
      }
    ],
    relatedSlugs: ["gst-calculator", "emi-calculator"]
  },
  {
    id: "age-calculator",
    slug: "age-calculator",
    name: "Age Calculator",
    category: "calculators",
    description: "Calculate exact age in years, months, days, and next birthday countdown.",
    popular: false,
    iconName: "Calendar",
    processingMode: "local",
    privacyModeLabel: "100% Local Calculation",
    seoTitle: "Exact Age Calculator — Years, Months, Days & Birthday",
    seoDescription: "Determine exact age from date of birth down to seconds, total days lived, and countdown to your next birthday.",
    faqs: [
      {
        question: "Does it account for leap years?",
        answer: "Yes, date math handles leap years and variable month lengths accurately."
      }
    ],
    relatedSlugs: ["unit-converter", "percentage-calculator"]
  },
  {
    id: "unit-converter",
    slug: "unit-converter",
    name: "Unit Converter",
    category: "calculators",
    description: "Convert units across length, weight, temperature, area, volume, speed, and data.",
    popular: false,
    iconName: "ArrowLeftRight",
    processingMode: "local",
    privacyModeLabel: "100% Local Calculation",
    seoTitle: "Universal Unit Converter — Length, Weight, Temp, Data",
    seoDescription: "Convert measurement units across 8 core categories with instant bi-directional updating.",
    faqs: [
      {
        question: "What unit categories are supported?",
        answer: "Length, Mass/Weight, Temperature, Area, Volume, Speed, Time, and Digital Storage Data."
      }
    ],
    relatedSlugs: ["age-calculator", "gst-calculator"]
  },

  // --- DEVELOPER TOOLS ---
  {
    id: "json-formatter",
    slug: "json-formatter",
    name: "JSON Formatter & Validator",
    category: "developer",
    description: "Format, beautify, minify, and validate JSON data with precise error highlighting.",
    popular: true,
    iconName: "Braces",
    processingMode: "local",
    privacyModeLabel: "100% Local Client Validation",
    seoTitle: "Online JSON Formatter, Beautifier & Validator",
    seoDescription: "Format, indent, minify, and debug JSON payloads with line-and-column error highlighting. 100% private.",
    faqs: [
      {
        question: "Is my API payload or JSON sent to a server?",
        answer: "Never. Parsing, formatting, and validation execute strictly in client JS memory."
      }
    ],
    relatedSlugs: ["json-to-csv", "sql-formatter"]
  },
  {
    id: "json-to-csv",
    slug: "json-to-csv",
    name: "JSON to CSV Converter",
    category: "developer",
    description: "Convert JSON array data into downloadable CSV files with nested object flattening.",
    popular: false,
    iconName: "FileSpreadsheet",
    processingMode: "local",
    privacyModeLabel: "100% Local Parsing",
    seoTitle: "Convert JSON to CSV Online — Download Spreadsheet",
    seoDescription: "Transform JSON arrays and objects into clean CSV spreadsheets with automatic key extraction and nested object flattening.",
    faqs: [
      {
        question: "Does it support nested JSON objects?",
        answer: "Yes, nested properties are flattened using dot notation (e.g. user.address.city)."
      }
    ],
    relatedSlugs: ["json-formatter", "sql-formatter"]
  },
  {
    id: "sql-formatter",
    slug: "sql-formatter",
    name: "SQL Formatter & Beautifier",
    category: "developer",
    description: "Format and beautify SQL queries across MySQL, PostgreSQL, SQLite, and T-SQL.",
    popular: false,
    iconName: "Database",
    processingMode: "local",
    privacyModeLabel: "100% Local Query Formatting",
    seoTitle: "SQL Formatter & Query Beautifier Online",
    seoDescription: "Beautify and format complex SQL statements with keyword capitalization and custom indentation.",
    faqs: [
      {
        question: "Which SQL dialects are supported?",
        answer: "Standard SQL, MySQL, PostgreSQL, SQLite, and Transact-SQL (SQL Server)."
      }
    ],
    relatedSlugs: ["json-formatter", "text-formatter"]
  }
];

export function getToolBySlug(slug: string): ToolMetadata | undefined {
  return TOOLS_REGISTRY.find((t) => t.slug === slug);
}

export function getPopularTools(): ToolMetadata[] {
  return TOOLS_REGISTRY.filter((t) => t.popular);
}

export function getToolsByCategory(category: ToolCategory): ToolMetadata[] {
  return TOOLS_REGISTRY.filter((t) => t.category === category);
}

/** Extra words people type that don't appear in a tool's name or description. */
const SEARCH_ALIASES: Record<string, string> = {
  translate: "translation translator ai language kannada hindi tamil telugu malayalam ocr scan document",
  understand: "summary summarize summarise explain ai link url youtube video news article research paper",
  "merge-pdf": "combine join append",
  "split-pdf": "extract pages separate cut",
  "compress-pdf": "shrink reduce smaller size optimize",
  "pdf-to-word": "docx doc convert editable",
  "word-to-pdf": "docx doc convert",
  "image-to-pdf": "photo picture png webp convert",
  "pdf-to-jpg": "image png picture convert export",
  "jpg-to-pdf": "jpeg photo convert",
  "image-compressor": "shrink reduce photo jpg png webp optimize",
  "image-resizer": "scale dimensions crop photo pixels",
  "background-remover": "transparent cutout erase remove bg",
  "qr-generator": "qrcode create make barcode wifi link",
  "qr-scanner": "qrcode read decode camera scan",
  "word-counter": "characters count words reading time",
  "text-formatter": "case uppercase lowercase clean trim",
  "gst-calculator": "tax vat india invoice",
  "emi-calculator": "loan mortgage interest monthly payment",
  "percentage-calculator": "percent discount increase decrease",
  "age-calculator": "birthday dob years",
  "unit-converter": "length weight temperature convert metric",
  "json-formatter": "pretty validate beautify minify",
  "json-to-csv": "spreadsheet excel export convert",
  "sql-formatter": "query beautify pretty mysql postgres",
};

/** Every word of the query must match somewhere in the tool's searchable text. */
export function searchTools(query: string): ToolMetadata[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return TOOLS_REGISTRY;
  return TOOLS_REGISTRY.filter((t) => {
    const haystack = [t.name, t.description, CATEGORY_MAP[t.category].name, t.slug.replace(/-/g, " "), SEARCH_ALIASES[t.slug] ?? ""]
      .join(" ")
      .toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}
