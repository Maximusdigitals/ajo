import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ajo. Save together, take turns.",
  description:
    "A savings circle for friends anywhere in the world. Everyone puts in the same amount each week. One person takes the whole pot each week, until everyone has had a turn.",
  // Relative icon path (no leading slash): under the /ajo base path
  // on GitHub Pages this resolves to /ajo/favicon.svg; on a server
  // deploy at / it resolves to /favicon.svg. An absolute "/favicon.svg"
  // would 404 on Pages.
  icons: { icon: "favicon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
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
