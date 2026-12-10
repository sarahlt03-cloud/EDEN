import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "EDEN",
  description: "Multilingual club management platform.",
  icons: {
    icon: "/eden/eden-icon-1024.png",
    apple: "/eden/eden-icon-1024.png",
  },
  appleWebApp: {
    capable: true,
    title: "EDEN",
    statusBarStyle: "black-translucent",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="min-h-full">
        <Suspense fallback={<main className="grid min-h-screen place-items-center bg-[#080808] text-[#d7cebb]">EDEN</main>}>
          {children}
        </Suspense>
      </body>
    </html>
  );
}
