import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CLARA+ — Gestión y Clasificación de Residuos Peligrosos ULima",
  description: "Plataforma interna mobile-first para clasificación, rotulado y declaración de residuos peligrosos (RESPEL) - Universidad de Lima.",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
