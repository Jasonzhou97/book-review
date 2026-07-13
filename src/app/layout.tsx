import type { Metadata } from "next";
import { Inter, Newsreader, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AppShell } from "@/components/app-shell";
import { getBookSummaries } from "@/lib/storage";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  adjustFontFallback: false,
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Second Shelf — your book knowledge base",
  description:
    "A local-first personal book review app for deep learning and long-term retention.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const books = await getBookSummaries();

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${newsreader.variable} ${mono.variable} font-sans antialiased`}
      >
        <ThemeProvider>
          <AppShell books={books}>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
