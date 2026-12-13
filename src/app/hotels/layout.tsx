import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hotels & Resorts in Bishoftu",
  description:
    "Every licensed hotel, resort, motel and lodge in Bishoftu, Ethiopia, with live room availability from the city's accommodation system and direct links to book on each hotel's own website.",
};

export default function HotelsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
