import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Winter Tour 2027 | Infinite Golf",
  description:
    "Post your round and see where you stand on the Infinite Golf Winter Tour, January 16 to April 30.",
};

export const viewport: Viewport = {
  themeColor: "#16300f",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-CA" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
