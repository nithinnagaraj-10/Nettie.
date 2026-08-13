export type ProcessingMode = "local" | "local-first" | "server";

export type ToolCategory =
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
    seoTitle: "Merge PDF Files Online — Free & 100% Private | NETTIE.",
    seoDescription: "Combine multiple PDF documents into a single file directly inside your browser. No files are uploaded to any server.",
    faqs: [
      {
        question: "Is my PDF uploaded to a server?",
        answer: "No. Merge PDF runs 100% locally in your web browser using Web Workers and pdf-lib. Your files never leave your device."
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
    seoTitle: "Split PDF Pages Online — Private & Fast | NETTIE.",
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
    seoTitle: "Compress PDF Online — Reduce File Size Privately | NETTIE.",
    seoDescription: "Shrink large PDF documents directly inside your browser. Fast, free, and completely local.",
    faqs: [
      {
        question: "Does compressing a PDF reduce text clarity?",
        answer: "Our intelligent compression resamples high-DPI images while retaining clear, crisp text vectors."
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
    processingMode: "local-first",
    privacyModeLabel: "Local-First Browser Engine",
    supportedFormats: [".pdf"],
    maxFileSizeMB: 30,
    seoTitle: "Convert PDF to Word (.docx) Online | NETTIE.",
    seoDescription: "Transform PDF text and formatting into editable Microsoft Word documents locally in your browser.",
    faqs: [
      {
        question: "Will my document layout be preserved?",
        answer: "Yes, our client-side parser extracts headings, paragraphs, and structure directly into .docx files."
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
    processingMode: "local-first",
    privacyModeLabel: "Local-First Browser Engine",
    supportedFormats: [".docx"],
    maxFileSizeMB: 30,
    seoTitle: "Convert Word (.docx) to PDF Online | NETTIE.",
    seoDescription: "Turn Microsoft Word documents into clean, professional PDF files directly in your web browser.",
    faqs: [
      {
        question: "Do I need Microsoft Word installed?",
        answer: "No. The document is parsed and rendered right inside your web browser."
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
    seoTitle: "Convert Images (JPG, PNG) to PDF Online | NETTIE.",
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
    seoTitle: "Convert PDF Pages to JPG Images Online | NETTIE.",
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
    seoTitle: "JPG to PDF Converter — Free & Private | NETTIE.",
    seoDescription: "Convert JPG pictures into a PDF document instantly without uploading files.",
    faqs: [
      {
        question: "Is there any file limit?",
        answer: "You can convert up to 50MB of images per batch 100% locally."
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
    seoTitle: "Compress JPG, PNG & WebP Images Online | NETTIE.",
    seoDescription: "Reduce image file sizes up to 90% without losing visual clarity. Real-time preview and quality sliders.",
    faqs: [
      {
        question: "How does local image compression work?",
        answer: "The browser renders your image using HTML Canvas APIs and Web Workers, encoding compressed images entirely on your device."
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
    seoTitle: "Resize Images Online — Custom Dimensions & Presets | NETTIE.",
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
    description: "Remove background from photos and subject images to create transparent PNGs.",
    popular: true,
    iconName: "Sparkles",
    processingMode: "local-first",
    privacyModeLabel: "Local WASM Segmentation Model",
    supportedFormats: [".jpg", ".jpeg", ".png", ".webp"],
    maxFileSizeMB: 15,
    seoTitle: "Remove Image Background Online — Transparent PNG | NETTIE.",
    seoDescription: "Remove photo backgrounds automatically using local machine learning thresholding and canvas edge detection.",
    faqs: [
      {
        question: "Is my photo sent to third-party AI APIs?",
        answer: "No! Unlike competitor sites that send photos to external cloud APIs, NETTIE. executes segmentation model in browser memory."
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
    seoTitle: "Free Custom QR Code Generator | NETTIE.",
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
    seoTitle: "Online QR Code Scanner — WebCam & Image Upload | NETTIE.",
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
    seoTitle: "Word Counter & Text Statistics Online | NETTIE.",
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
    seoTitle: "Online Text Case Converter & Sanitizer | NETTIE.",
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
    seoTitle: "GST & VAT Calculator Online — Inclusive & Exclusive | NETTIE.",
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
    seoTitle: "EMI Loan Calculator — Home, Car & Personal Loans | NETTIE.",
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
    seoTitle: "Percentage Calculator — Instant % Increase & Proportion | NETTIE.",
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
    seoTitle: "Exact Age Calculator — Years, Months, Days & Birthday | NETTIE.",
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
    seoTitle: "Universal Unit Converter — Length, Weight, Temp, Data | NETTIE.",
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
    seoTitle: "Online JSON Formatter, Beautifier & Validator | NETTIE.",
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
    seoTitle: "Convert JSON to CSV Online — Download Spreadsheet | NETTIE.",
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
    seoTitle: "SQL Formatter & Query Beautifier Online | NETTIE.",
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

export function searchTools(query: string): ToolMetadata[] {
  const q = query.toLowerCase().trim();
  if (!q) return TOOLS_REGISTRY;
  return TOOLS_REGISTRY.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      t.slug.toLowerCase().includes(q)
  );
}
