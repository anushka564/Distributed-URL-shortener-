import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "relay — links, made simple",
  description: "Turn long URLs into short links you can share anywhere.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
