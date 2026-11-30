import Link from "next/link";

/** Links between the English, Hindi and Kannada versions of a page. */
export function LanguageLinks({ path, current }: { path: string; current: "en" | "hi" | "kn" }) {
  const items = [
    { code: "en", label: "English", href: path || "/" },
    { code: "hi", label: "हिन्दी", href: `/hi${path}` },
    { code: "kn", label: "ಕನ್ನಡ", href: `/kn${path}` },
  ] as const;
  return (
    <nav aria-label="Language" className="flex items-center gap-3 text-xs">
      {items.map((i) =>
        i.code === current ? (
          <span key={i.code} className="font-semibold text-ink dark:text-ivory" aria-current="page">
            {i.label}
          </span>
        ) : (
          <Link key={i.code} href={i.href} hrefLang={i.code} lang={i.code} className="text-muted dark:text-zinc-400 hover:text-ink dark:hover:text-ivory underline-offset-4 hover:underline">
            {i.label}
          </Link>
        )
      )}
    </nav>
  );
}
