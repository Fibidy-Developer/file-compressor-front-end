// ==================== src/types/index.ts ====================
export interface FileWithPreview extends File {
  preview?: string;
}

export interface CompressionResult {
  file: File;
  originalSize: number;
  compressedSize: number;
  compressionRatio: string;
  savedBytes: number;
  downloadUrl: string;
}