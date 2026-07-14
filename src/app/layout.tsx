import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "bio.lol - Custom Bio Pages",
  description: "Create your own customizable bio page with music, themes, and links.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
