import type { Metadata } from "next";
import { ConnectionNotice } from "@/components/connection-notice";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "News 24/7: news that knows where you are", template: "%s | News 24/7" },
  description: "The latest news for any city in India, with its topics, tone, timing and sources laid out.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={fontVariables}>
      <body className="min-h-dvh font-sans antialiased">
        <ConnectionNotice />
        {children}
      </body>
    </html>
  );
}
