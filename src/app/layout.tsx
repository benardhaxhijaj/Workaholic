import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Workaholic Construction ERP",
  description:
    "Progress draw billing, field logs, and project financial integrity.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
