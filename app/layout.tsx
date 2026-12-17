import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "ONLY BOZOR — Aqlli savdo maydoni", description: "Bozor va do‘konlardagi mahsulotlarni toping." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="uz"><body>{children}</body></html>; }