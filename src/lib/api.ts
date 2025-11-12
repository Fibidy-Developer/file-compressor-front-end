import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export interface CompressionInfo {
  originalSize: number;
  compressedSize: number;
  compressionRatio: string;
  format?: string;
  pageCount?: number;
  savedBytes: number;
}

export const compressImage = async (
  file: File,
  quality: number = 80,
  format?: string
): Promise<{ blob: Blob; info: CompressionInfo }> => {
  const formData = new FormData();
  formData.append("file", file);

  const params = new URLSearchParams();
  params.append("quality", quality.toString());
  if (format && format !== "original") {
    params.append("format", format);
  }

  const response = await api.post(
    `/api/compress/image?${params.toString()}`,
    formData,
    {
      responseType: "blob",
    }
  );

  console.log("🔍 Image Headers:", response.headers);

  const info: CompressionInfo = {
    originalSize: parseInt(response.headers["x-original-size"] || "0"),
    compressedSize: parseInt(response.headers["x-compressed-size"] || "0"),
    compressionRatio: response.headers["x-compression-ratio"] || "0%",
    format: response.headers["content-type"]?.split("/")[1],
    savedBytes: parseInt(response.headers["x-saved-bytes"] || "0"),
  };

  return { blob: response.data, info };
};

export const compressPdf = async (
  file: File,
  quality: "low" | "medium" | "high" = "medium"
): Promise<{ blob: Blob; info: CompressionInfo }> => {
  const formData = new FormData();
  formData.append("file", file);

  const params = new URLSearchParams();
  params.append("quality", quality);

  const response = await api.post(
    `/api/compress/pdf?${params.toString()}`,
    formData,
    {
      responseType: "blob",
    }
  );

  console.log("🔍 PDF Response Headers:", response.headers);

  const info: CompressionInfo = {
    originalSize: parseInt(response.headers["x-original-size"] || "0"),
    compressedSize: parseInt(response.headers["x-compressed-size"] || "0"),
    compressionRatio: response.headers["x-compression-ratio"] || "0%",
    pageCount: parseInt(response.headers["x-page-count"] || "0"),
    savedBytes: parseInt(response.headers["x-saved-bytes"] || "0"),
  };

  console.log("🔍 Parsed Info:", info);

  return { blob: response.data, info };
};