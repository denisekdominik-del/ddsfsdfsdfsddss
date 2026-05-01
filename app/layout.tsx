import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import {
  AnimatedBackground,
  CursorGlow,
} from "@/components/ui/animated-background";
import { Nav } from "@/components/nav";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "DenFolio – Portfolio Dashboard",
  description:
    "A glassmorphic personal portfolio dashboard with live market data and AI insights.",
};

export const viewport: Viewport = {
  themeColor: "#06070d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} antialiased min-h-screen`}>
        <AnimatedBackground />
        <CursorGlow />
        <Nav />
        <main className="mx-auto max-w-7xl px-4 lg:px-6 pb-24 pt-6">
          {children}
        </main>
      </body>
    </html>
  );
}
