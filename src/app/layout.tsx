// ==================== src/app/layout.tsx ====================
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "File Compressor - Free Image & PDF Compression",
  description: "Compress images (JPEG, PNG, WebP) and PDF documents online. Fast, secure, and free. Reduce file sizes up to 88% without quality loss.",
  keywords: ["compress", "image", "pdf", "compressor", "free", "online"],
  authors: [{ name: "Your Name" }],
  openGraph: {
    title: "File Compressor - Free Image & PDF Compression",
    description: "Compress your files easily. Fast, secure, and free.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
          {children}
        </div>
      </body>
    </html>
  );
}