import type { Metadata } from "next";
import "./globals.css";
import { FayaStoreProvider } from "@/context/FayaStoreContext";
import { SiteShell } from "@/components/SiteShell";

export const metadata: Metadata = {
  title: "FAYA Nepal – Forum for Awareness and Youth Activity",
  description:
    "Interactive frontend demo for FAYA Nepal modeled after CDC Doti: empowering communities across Sudurpashchim Province through education, health, governance, livelihoods, and disaster resilience.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Khand:wght@500;600;700&family=Roboto:ital,wght@0,300;0,400;0,500;0,700;0,900;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans min-h-screen flex flex-col bg-white text-slate-800">
        <FayaStoreProvider>
          <SiteShell>{children}</SiteShell>
        </FayaStoreProvider>
      </body>
    </html>
  );
}
