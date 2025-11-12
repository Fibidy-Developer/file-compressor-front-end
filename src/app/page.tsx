// ==================== src/app/page.tsx ====================
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ImageCompressor from "@/components/ImageCompressor";
import PdfCompressor from "@/components/PdfCompressor";
import { FileImage, FileText, Zap, Shield, Layers } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="p-3 bg-primary/10 rounded-xl">
                <Layers className="h-8 w-8 text-primary" />
              </div>
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-slate-100 dark:to-slate-300">
              File Compressor
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Compress your images and PDF documents easily. Free, fast, and secure.
              <br />
              <span className="text-sm">All processing happens on our server.</span>
            </p>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="pdf" className="w-full">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 h-12">
              <TabsTrigger value="pdf" className="flex items-center gap-2 text-base">
                <FileText className="h-5 w-5" />
                PDF
              </TabsTrigger>
              <TabsTrigger value="image" className="flex items-center gap-2 text-base">
                <FileImage className="h-5 w-5" />
                Image
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pdf" className="mt-6">
              <PdfCompressor />
            </TabsContent>

            <TabsContent value="image" className="mt-6">
              <ImageCompressor />
            </TabsContent>
          </Tabs>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
            <div className="text-center space-y-3 p-6 rounded-lg bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border border-slate-200 dark:border-slate-700">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <FileImage className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg">Multiple Formats</h3>
              <p className="text-sm text-muted-foreground">
                Support for JPEG, PNG, WebP images and PDF documents with 3 quality levels
              </p>
            </div>

            <div className="text-center space-y-3 p-6 rounded-lg bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border border-slate-200 dark:border-slate-700">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg">Fast Processing</h3>
              <p className="text-sm text-muted-foreground">
                Quick compression with optimized algorithms. Reduce file sizes up to 88%
              </p>
            </div>

            <div className="text-center space-y-3 p-6 rounded-lg bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border border-slate-200 dark:border-slate-700">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg">Secure & Private</h3>
              <p className="text-sm text-muted-foreground">
                Files are processed securely and automatically deleted after compression
              </p>
            </div>
          </div>

          {/* Footer */}
          <footer className="text-center text-sm text-muted-foreground pt-8 border-t space-y-2">
            <p className="font-medium">
              Built with Next.js 14, NestJS, Sharp, Ghostscript & pdf-lib
            </p>
            <p className="text-xs">
              © 2025 File Compressor. All rights reserved.
            </p>
          </footer>
        </div>
      </div>
    </main>
  );
}
