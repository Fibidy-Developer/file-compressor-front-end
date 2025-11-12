"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  Download,
  Image as ImageIcon,
  Loader2,
  X,
  CheckCircle2,
  ImagePlus,
  Sparkles,
  Gauge,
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
import { compressImage, CompressionInfo } from "@/lib/api";
import { formatBytes } from "@/lib/utils";

export default function ImageCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [quality, setQuality] = useState(80);
  const [format, setFormat] = useState<string>("original");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CompressionInfo | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string>("");

  const formatOptions = [
    {
      value: "original",
      label: "Keep Original",
      icon: ImageIcon,
      description: "No conversion",
    },
    {
      value: "jpeg",
      label: "JPEG",
      icon: ImagePlus,
      description: "Best for photos",
    },
    {
      value: "png",
      label: "PNG",
      icon: Sparkles,
      description: "Lossless quality",
    },
    {
      value: "webp",
      label: "WebP",
      icon: Gauge,
      description: "Modern & efficient",
    },
  ];

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
      setDownloadUrl("");

      const reader = new FileReader();
      reader.onload = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  });

  const handleCompress = async () => {
    if (!file) return;

    setLoading(true);
    try {
      const formatToUse = format === "original" ? undefined : format;
      const { blob, info } = await compressImage(file, quality, formatToUse);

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
    a.download = `compressed-q${quality}.${result?.format || "jpg"}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const resetForm = () => {
    setFile(null);
    setPreview("");
    setResult(null);
    setDownloadUrl("");
    setQuality(80);
    setFormat("original");
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  };

  const getQualityLabel = () => {
    if (quality < 50) return { text: "Aggressive", color: "text-orange-600" };
    if (quality < 70) return { text: "Moderate", color: "text-blue-600" };
    if (quality < 85) return { text: "Balanced", color: "text-green-600" };
    return { text: "High Quality", color: "text-purple-600" };
  };

  const qualityLabel = getQualityLabel();
  const selectedFormat = formatOptions.find((opt) => opt.value === format);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ImageIcon className="h-6 w-6" />
          Image Compressor
        </CardTitle>
        <CardDescription>
          Compress JPEG, PNG, or WebP images up to 10MB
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
              {isDragActive
                ? "Drop your image here"
                : "Drag & drop an image here"}
            </p>
            <p className="text-sm text-muted-foreground">
              or click to browse • Max 10MB
            </p>
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <span className="px-2 py-1 bg-muted rounded flex items-center gap-1">
                <ImageIcon className="h-3 w-3" />
                JPEG
              </span>
              <span className="px-2 py-1 bg-muted rounded flex items-center gap-1">
                <ImageIcon className="h-3 w-3" />
                PNG
              </span>
              <span className="px-2 py-1 bg-muted rounded flex items-center gap-1">
                <ImageIcon className="h-3 w-3" />
                WebP
              </span>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Preview */}
            {preview && (
              <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-muted">
                <img
                  src={preview}
                  alt="Preview"
                  className="object-contain w-full h-full"
                />
                {!loading && !result && (
                  <Button
                    onClick={resetForm}
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            )}

            {/* Settings */}
            <div className="space-y-4">
              {/* Quality Slider */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Gauge className="h-4 w-4" />
                    Quality: {quality}%
                  </label>
                  <span className={`text-xs font-medium ${qualityLabel.color}`}>
                    {qualityLabel.text}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={quality}
                  onChange={(e) => setQuality(parseInt(e.target.value))}
                  className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                  disabled={loading}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Smaller</span>
                  <span>Better Quality</span>
                </div>
              </div>

              {/* Format Selection */}
              <div className="space-y-3">
                <label className="text-sm font-medium flex items-center gap-2">
                  <ImagePlus className="h-4 w-4" />
                  Output Format
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {formatOptions.map((option) => {
                    const Icon = option.icon;
                    const isSelected = format === option.value;

                    return (
                      <button
                        key={option.value}
                        onClick={() => !loading && setFormat(option.value)}
                        disabled={loading}
                        className={`p-3 rounded-lg border-2 transition-all text-left ${isSelected
                          ? "border-primary bg-primary/5"
                          : "border-muted hover:border-primary/50"
                          } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Icon className="h-4 w-4 text-primary" />
                          <span className="font-medium text-sm">
                            {option.label}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {option.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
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
                  {result.format && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Format:</span>
                      <span className="font-medium uppercase">
                        {result.format}
                      </span>
                    </div>
                  )}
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
                        {selectedFormat && (
                          <selectedFormat.icon className="mr-2 h-4 w-4" />
                        )}
                        Compress Image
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
                    Download Compressed Image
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