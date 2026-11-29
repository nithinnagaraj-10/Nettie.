"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="max-w-xl mx-auto py-16 text-center space-y-4">
      <h1 className="text-2xl sm:text-3xl font-black text-ink dark:text-ivory">Something went wrong</h1>
      <p className="text-sm text-muted dark:text-zinc-400">
        The page hit an unexpected error. Your files were never uploaded, so nothing was lost on our side. Try again,
        or reload the page.
      </p>
      <div className="flex justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Reload page
        </Button>
      </div>
    </div>
  );
}
