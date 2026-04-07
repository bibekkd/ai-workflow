import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Workflow Evaluator",
  description:
    "Analyze AI-assisted coding transcripts and evaluate engineering workflow quality through structured, explainable scoring.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-background text-foreground">
        <div className="relative flex min-h-full flex-col">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(231,166,91,0.22),transparent_28%),radial-gradient(circle_at_85%_15%,rgba(20,52,43,0.16),transparent_26%),radial-gradient(circle_at_bottom_right,rgba(142,59,46,0.14),transparent_22%)]" />
          <div className="relative flex min-h-full flex-col">{children}</div>
        </div>
      </body>
    </html>
  );
}
