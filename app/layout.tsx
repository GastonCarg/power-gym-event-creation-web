import { Loader } from "@/components/loader";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import type React from "react";
import { Suspense } from "react";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Power Gym - Gestión de Eventos",
  description: "Sistema de gestión de eventos para Power Gym",
  generator: "v0.app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="overflow-hidden">
      <body className={inter.className}>
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex items-center justify-center">
              <Loader />
            </div>
          }
        >
          {children}
        </Suspense>
      </body>
    </html>
  );
}
