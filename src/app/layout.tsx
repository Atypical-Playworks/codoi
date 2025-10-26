import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

const inter = Inter({ 
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-inter",
});

const spaceGrotesk = Space_Grotesk({ 
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-space-grotesk",
});

export const metadata: Metadata = {
  title: "Codoi — Understand the Human Behind the Code",
  description: "AI-powered insights that reveal who developers truly are. For recruiters seeking cultural fit. For engineers assessing code quality. For developers planning growth.",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicons/icon-96.png", sizes: "96x96" },
      { url: "/favicons/icon-192.png", sizes: "192x192" }
    ],
    shortcut: "/favicons/icon-96.png",
    apple: "/favicons/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#3b82f6" />
      </head>
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-body antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
