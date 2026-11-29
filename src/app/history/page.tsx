import type { Metadata } from "next";
import { HistoryView } from "@/components/history/HistoryView";

export const metadata: Metadata = {
  title: "Your recent activity",
  description: "A list of files you recently created with NETTIE. tools, stored only in this browser.",
  robots: { index: false, follow: true },
};

export default function HistoryPage() {
  return <HistoryView />;
}
