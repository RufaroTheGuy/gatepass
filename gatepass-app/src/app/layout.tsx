import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GATEPASS — Vehicle Movement Authorization",
  description: "Vehicle pool gate-pass authorization for Security, Administration, and the CEO.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
