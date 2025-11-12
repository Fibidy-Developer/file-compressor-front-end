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
  X,
  AlertTriangle,
  AlertCircle,
  Wifi,
  FileWarning,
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { compressPdf, CompressionInfo } from "@/lib/api";
import { formatBytes } from "@/lib/utils";

// ============================================
// ERROR CONFIGURATIONS
// ============================================
const ERROR_CONFIGS = {
  "already-compressed": {
    icon: FileWarning,
    title: "File Already Optimized",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-800",
  },
  network: {
    icon: Wifi,
    title: "Connection Error",
    color: "text-red-600 dark:text-red-400",
    bg: "bg-red-50 dark:bg-red-950/30",
    border: "border-red-200 dark:border-red-800",
  },
  size: {
    icon: AlertTriangle,
    title: "File Too Large",
    color: "text-orange-600 dark:text-orange-400",
    bg: "bg-orange-50 dark:bg-orange-950/30",
    border: "border-orange-200 dark:border-orange-800",
  },
  general: {
    icon: AlertCircle,
    title: "Compression Failed",
    color: "text-red-600 dark:text-red-400",
    bg: "bg-red-50 dark:bg-red-950/30",
    border: "border-red-200 dark:border-red-800",
  },
} as const;

type ErrorType = keyof typeof ERROR_CONFIGS;

interface ErrorState {
  type: ErrorType;
  message: string;
  suggestion?: string;
}

// ============================================
// QUALITY OPTIONS CONFIGURATION
// ============================================
const QUALITY_OPTIONS = [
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

// ============================================
// MAIN COMPONENT
// ============================================
export default function PdfCompressor() {
  // State Management
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState<"low" | "medium" | "high">("medium");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CompressionInfo | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string>("");
  const [error, setError] = useState<ErrorState | null>(null);

  // ============================================
  // FILE DROP HANDLER
  // ============================================
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
      setDownloadUrl("");
      setError(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
    },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024, // 20MB
  });

  // ============================================
  // COMPRESSION HANDLER WITH ERROR DETECTION
  // ============================================
  const handleCompress = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const { blob, info } = await compressPdf(file, quality);

      // Check if compression actually reduced file size
      if (blob.size >= file.size) {
        setError({
          type: "already-compressed",
          message: `Your PDF is already optimized. The compressed file (${formatBytes(
            blob.size
          )}) would be equal to or larger than the original (${formatBytes(
            file.size
          )}).`,
          suggestion:
            "Try using a lower quality setting, or your file may already be at optimal compression.",
        });
        setLoading(false);
        return;
      }

      // Success - set results
      setResult(info);
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
    } catch (err: any) {
      console.error("Compression failed:", err);

      // Intelligent error detection
      if (err.message?.includes("network") || err.message?.includes("fetch")) {
        setError({
          type: "network",
          message:
            "Unable to connect to the compression service. Please check your internet connection.",
          suggestion:
            "Try again in a few moments or check your network settings.",
        });
      } else if (
        err.message?.includes("size") ||
        err.message?.includes("too large")
      ) {
        setError({
          type: "size",
          message: "File size exceeds the maximum limit of 20MB.",
          suggestion:
            "Try splitting your PDF into smaller parts or use a desktop application for large files.",
        });
      } else if (
        err.message?.includes("already compressed") ||
        err.message?.includes("original")
      ) {
        setError({
          type: "already-compressed",
          message:
            "This PDF is already highly compressed and cannot be reduced further.",
          suggestion:
            "Your file is already optimized. No further compression is possible without quality loss.",
        });
      } else {
        setError({
          type: "general",
          message:
            err.message || "An unexpected error occurred during compression.",
          suggestion:
            "Please try again or contact support if the problem persists.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // DOWNLOAD HANDLER
  // ============================================
  const handleDownload = () => {
    if (!downloadUrl) return;

    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = `compressed-${quality}-${file?.name || "document.pdf"}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // ============================================
  // RESET FORM
  // ============================================
  const resetForm = () => {
    setFile(null);
    setResult(null);
    setDownloadUrl("");
    setError(null);
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  };

  const selectedOption = QUALITY_OPTIONS.find((opt) => opt.value === quality);

  // ============================================
  // RENDER
  // ============================================
  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl">
          <FileText className="h-7 w-7" />
          PDF Compressor
        </CardTitle>
        <CardDescription className="text-base">
          Compress PDF documents up to 20MB with 3 quality levels
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* ============================================ */}
        {/* UPLOAD DROPZONE */}
        {/* ============================================ */}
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
            {/* ============================================ */}
            {/* FILE INFO */}
            {/* ============================================ */}
            <div className="flex items-center gap-3 p-4 bg-muted rounded-lg relative">
              <FileText className="h-8 w-8 text-muted-foreground flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{file.name}</p>
                <p className="text-sm text-muted-foreground">
                  {formatBytes(file.size)}
                </p>
              </div>
              {!loading && (
                <Button
                  onClick={resetForm}
                  variant="ghost"
                  size="icon"
                  className="flex-shrink-0"
                  aria-label="Remove file"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            {/* ============================================ */}
            {/* ERROR ALERT COMPONENT */}
            {/* ============================================ */}
            {error && (
              <Alert
                className={`${ERROR_CONFIGS[error.type].bg} ${ERROR_CONFIGS[error.type].border} border-2`}
              >
                <div className="flex gap-3">
                  {(() => {
                    const ErrorIcon = ERROR_CONFIGS[error.type].icon;
                    return (
                      <ErrorIcon
                        className={`h-5 w-5 ${ERROR_CONFIGS[error.type].color} flex-shrink-0 mt-0.5`}
                      />
                    );
                  })()}
                  <div className="flex-1 space-y-2">
                    <AlertTitle className="font-semibold text-base mb-1">
                      {ERROR_CONFIGS[error.type].title}
                    </AlertTitle>
                    <AlertDescription className="text-sm space-y-2">
                      <p>{error.message}</p>
                      {error.suggestion && (
                        <p className="text-xs opacity-80 italic">
                          💡 {error.suggestion}
                        </p>
                      )}
                    </AlertDescription>

                    {/* Quick Actions for Already-Compressed Error */}
                    {error.type === "already-compressed" && (
                      <div className="flex gap-2 mt-3 flex-wrap">
                        <Button
                          onClick={() => {
                            setQuality(quality === "low" ? "medium" : "low");
                            setError(null);
                          }}
                          variant="outline"
                          size="sm"
                          className="text-xs"
                        >
                          Try Lower Quality
                        </Button>
                        <Button
                          onClick={resetForm}
                          variant="outline"
                          size="sm"
                          className="text-xs"
                        >
                          Choose Different File
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </Alert>
            )}

            {/* ============================================ */}
            {/* QUALITY SELECTOR */}
            {/* ============================================ */}
            <div>
              <label className="text-sm font-medium mb-3 flex items-center gap-2">
                <span>Compression Quality</span>
                <div className="relative group">
                  <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                  <div className="absolute left-0 top-6 w-64 p-2 bg-popover text-popover-foreground text-xs rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 border">
                    Choose based on your needs. Lower quality = smaller file
                    size.
                  </div>
                </div>
              </label>

              <div className="space-y-3">
                {QUALITY_OPTIONS.map((option) => {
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
                      role="radio"
                      aria-checked={isSelected}
                      tabIndex={0}
                    >
                      <div className="flex items-start gap-3">
                        {/* Radio Button */}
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
                            <span
                              className={`inline-flex items-center gap-1 ${option.bgColor} ${option.color} px-2 py-1 rounded`}
                            >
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

            {/* ============================================ */}
            {/* SUCCESS RESULTS */}
            {/* ============================================ */}
            {result && !error && (
              <div className="space-y-3 p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 rounded-lg border-2 border-green-500/30">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                  Compression Successful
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
                    <span className="font-medium text-green-600 dark:text-green-400">
                      {formatBytes(Number(result.compressedSize) || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Pages:</span>
                    <span className="font-medium">
                      {Number(result.pageCount) || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm pt-2 border-t border-green-500/20">
                    <span className="text-muted-foreground font-medium">
                      You saved:
                    </span>
                    <span className="font-bold text-green-600 dark:text-green-400">
                      {formatBytes(Number(result.savedBytes) || 0)} (
                      {result.compressionRatio || "0%"})
                    </span>
                  </div>
                </div>
                <Progress
                  value={parseFloat(result.compressionRatio || "0")}
                  className="h-2"
                />
              </div>
            )}

            {/* ============================================ */}
            {/* ACTION BUTTONS */}
            {/* ============================================ */}
            <div className="flex gap-2 flex-wrap">
              {!result ? (
                <>
                  <Button
                    onClick={handleCompress}
                    disabled={loading}
                    className="flex-1 min-w-[200px]"
                    size="lg"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Compressing...
                      </>
                    ) : (
                      <>
                        {selectedOption && (
                          <selectedOption.icon className="mr-2 h-4 w-4" />
                        )}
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
                  <Button
                    onClick={handleDownload}
                    className="flex-1 min-w-[200px]"
                    size="lg"
                  >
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