import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Printo – 3D-gedruckte Ideen",
  description: "Entdecke durchdachte Alltagshelfer, Gaming-Zubehör und Designobjekte aus dem 3D-Druck.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="de"><body>{children}</body></html>;
}