import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { ToastProvider } from "@/components/ToastProvider";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Gatherly | Discover and manage events",
  description: "Discover conferences, concerts, weddings, and business events.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#f97316" />
        <link rel="apple-touch-icon" href="/icon.jpg" />
      </head>
      <body suppressHydrationWarning>
        <Navbar />
        {children}
        <ToastProvider />
        <Footer />
        <script dangerouslySetInnerHTML={{ __html: "if ('serviceWorker' in navigator) { window.addEventListener('load', function() { navigator.serviceWorker.register('/sw.js'); }); }" }} />
      </body>
    </html>
  );
}
