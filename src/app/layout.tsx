import type { Metadata } from "next";
import { Geist, Geist_Mono, Fraunces } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Visit Bishoftu — Official Tourism Site of Ethiopia's Lake City",
    template: "%s · Visit Bishoftu",
  },
  description:
    "Plan your trip to Bishoftu (Debre Zeit), Ethiopia: crater lakes, the Irecha festival, lakeside resorts and live hotel room availability from the city's accommodation system. 45 km from Addis Ababa.",
  keywords: ["Bishoftu", "Debre Zeit", "Oromia", "Ethiopia", "Visit Bishoftu", "Crater Lakes", "Lake Hora", "Irecha", "Resorts", "Hotels near Addis Ababa"],
  authors: [{ name: "Bishoftu City Culture & Tourism Office" }],
  openGraph: {
    title: "Visit Bishoftu — Ethiopia's Lake City",
    description: "Crater lakes, culture and lakeside resorts, an hour from Addis Ababa. See live room availability and book direct with hotels.",
    siteName: "Visit Bishoftu",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Visit Bishoftu — Ethiopia's Lake City",
    description: "Crater lakes, culture and lakeside resorts, an hour from Addis Ababa.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
