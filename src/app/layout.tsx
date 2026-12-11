import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SecureXpress | Package Tracking",
  description: "Track your SecureXpress shipment in real time.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
