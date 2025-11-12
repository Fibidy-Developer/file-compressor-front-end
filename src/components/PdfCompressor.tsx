"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  Download,
  FileText,
  Loader2,
  Info,
  Smartphone,
  Mail,
  Printer,
  CheckCircle2,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { compressPdf, CompressionInfo } from "@/lib/api";
import { formatBytes } from "@/lib/utils";

export default function PdfCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState<"low" | "medium" | "high">("medium");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CompressionInfo | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string>("");

  const qualityOptions = [
    {
      value: "low" as const,
      label: "Low",
      dpi: "72 DPI",
      description: "Smallest file size",
      useCase: "Quick sharing, web preview only",
      icon: Smartphone,
      compression: "~88%",
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-50 dark:bg-blue-950/30",
      borderColor: "border-blue-200 dark:border-blue-800",
    },
    {
      value: "medium" as const,
      label: "Medium",
      dpi: "100 DPI",
      description: "Balanced quality",
      useCase: "Email attachments, general use",
      icon: Mail,
      compression: "~80%",
      recommended: true,
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-50 dark:bg-green-950/30",
      borderColor: "border-green-200 dark:border-green-800",
    },
    {
      value: "high" as const,
      label: "High",
      dpi: "150 DPI",
      description: "Best quality",
      useCase: "Print documents, archival",
      icon: Printer,
      compression: "~0-30%",
      color: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-50 dark:bg-purple-950/30",
      borderColor: "border-purple-200 dark:border-purple-800",
    },
  ];

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
      setDownloadUrl("");
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
    },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024,
  });

  const handleCompress = async () => {
    if (!file) return;

    setLoading(true);
    try {
      const { blob, info } = await compressPdf(file, quality);

      setResult(info);
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
    } catch (error) {
      console.error("Compression failed:", error);
      alert("Compression failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!downloadUrl) return;

    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = `compressed-${quality}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const resetForm = () => {
    setFile(null);
    setResult(null);
    setDownloadUrl("");
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  };

  const selectedOption = qualityOptions.find((opt) => opt.value === quality);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-6 w-6" />
          PDF Compressor
        </CardTitle>
        <CardDescription>
          Compress PDF documents up to 20MB with 3 quality levels
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!file ? (
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all ${isDragActive
              ? "border-primary bg-primary/5 scale-105"
              : "border-muted-foreground/25 hover:border-primary/50 hover:bg-primary/5"
              }`}
          >
            <input {...getInputProps()} />
            <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-medium mb-2">
              {isDragActive ? "Drop your PDF here" : "Drag & drop a PDF here"}
            </p>
            <p className="text-sm text-muted-foreground">
              or click to browse • Max 20MB
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* File Info */}
            <div className="flex items-center gap-3 p-4 bg-muted rounded-lg relative">
              <FileText className="h-8 w-8 text-muted-foreground flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{file.name}</p>
                <p className="text-sm text-muted-foreground">
                  {formatBytes(file.size)}
                </p>
              </div>
              {!loading && !result && (
                <Button
                  onClick={resetForm}
                  variant="ghost"
                  size="icon"
                  className="flex-shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            {/* Quality Options */}
            <div>
              <label className="text-sm font-medium mb-3 flex items-center gap-2">
                <span>Compression Quality</span>
                <div className="relative group">
                  <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                  <div className="absolute left-0 top-6 w-64 p-2 bg-popover text-popover-foreground text-xs rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 border">
                    Choose based on your needs. Lower quality = smaller file size.
                  </div>
                </div>
              </label>

              <div className="space-y-3">
                {qualityOptions.map((option) => {
                  const Icon = option.icon;
                  const isSelected = quality === option.value;

                  return (
                    <div
                      key={option.value}
                      onClick={() => !loading && setQuality(option.value)}
                      className={`relative p-4 rounded-lg border-2 transition-all cursor-pointer ${isSelected
                        ? `${option.borderColor} ${option.bgColor}`
                        : "border-muted hover:border-primary/50"
                        } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      <div className="flex items-start gap-3">
                        {/* Radio */}
                        <div className="pt-1">
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected
                              ? "border-primary"
                              : "border-muted-foreground"
                              }`}
                          >
                            {isSelected && (
                              <div className="w-3 h-3 rounded-full bg-primary" />
                            )}
                          </div>
                        </div>

                        {/* Icon */}
                        <div className={`pt-0.5 ${option.color}`}>
                          <Icon className="h-6 w-6" />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h4 className="font-semibold text-base">
                              {option.label}
                            </h4>
                            <span className="text-xs text-muted-foreground">
                              ({option.dpi})
                            </span>
                            {option.recommended && (
                              <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full font-medium">
                                Recommended
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {option.description}
                          </p>
                          <div className="flex flex-wrap gap-2 text-xs">
                            <span className="inline-flex items-center gap-1 bg-muted px-2 py-1 rounded">
                              <span className="font-medium">Best for:</span>
                              {option.useCase}
                            </span>
                            <span className={`inline-flex items-center gap-1 ${option.bgColor} ${option.color} px-2 py-1 rounded`}>
                              <span className="font-medium">Save:</span>
                              {option.compression}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Results */}
            {result && (
              <div className="space-y-3 p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 rounded-lg border-2 border-green-500/30">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                  Compression Results
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Original:</span>
                    <span className="font-medium">
                      {formatBytes(Number(result.originalSize) || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Compressed:</span>
                    <span className="font-medium">
                      {formatBytes(Number(result.compressedSize) || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Pages:</span>
                    <span className="font-medium">{Number(result.pageCount) || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm pt-2 border-t border-green-500/20">
                    <span className="text-muted-foreground font-medium">
                      You saved:
                    </span>
                    <span className="font-bold text-green-600 dark:text-green-400">
                      {formatBytes(Number(result.savedBytes) || 0)} ({result.compressionRatio || '0%'})
                    </span>
                  </div>
                </div>
                <Progress
                  value={parseFloat(result.compressionRatio || '0')}
                  className="h-2"
                />
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              {!result ? (
                <>
                  <Button
                    onClick={handleCompress}
                    disabled={loading}
                    className="flex-1"
                    size="lg"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Compressing...
                      </>
                    ) : (
                      <>
                        {selectedOption && <selectedOption.icon className="mr-2 h-4 w-4" />}
                        Compress PDF ({quality})
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={resetForm}
                    variant="outline"
                    disabled={loading}
                    size="lg"
                  >
                    Cancel
                  </Button>
                </>
              ) : (
                <>
                  <Button onClick={handleDownload} className="flex-1" size="lg">
                    <Download className="mr-2 h-4 w-4" />
                    Download Compressed PDF
                  </Button>
                  <Button onClick={resetForm} variant="outline" size="lg">
                    Compress Another
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}