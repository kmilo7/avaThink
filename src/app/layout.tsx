import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import SiteFooter from "@/components/SiteFooter";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "avaThink",
  description:
    "Mensajes anónimos sobre cómo un grupo percibe a cada compañero.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${jetbrainsMono.variable} h-full`}>
      <body className={`${jetbrainsMono.className} min-h-full antialiased`}>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
