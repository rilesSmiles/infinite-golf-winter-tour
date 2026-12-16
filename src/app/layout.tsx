import type { Metadata, Viewport } from "next";
import "./globals.css";
import { NoZoom } from "@/components/no-zoom";

export const metadata: Metadata = {
  title: "Winter Tour 2027 | Infinite Golf",
  description:
    "Post your round and see where you stand on the Infinite Golf Winter Tour, January 16 to April 30.",
};

export const viewport: Viewport = {
  themeColor: "#faf2d5",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-CA" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&f[]=zodiak@900&display=swap" />
      </head>
      <body className="min-h-full">
        <NoZoom />
        {children}
      </body>
    </html>
  );
}
