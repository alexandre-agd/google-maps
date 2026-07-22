export interface ExtractedPhoto {
  id: string;
  originalInputUrl: string;
  baseUrl: string;
  maxQualityUrl: string;
  uhdUrl: string;
  hdUrl: string;
  thumbUrl: string;
  establishmentName?: string;
  estimatedWidth?: number;
  estimatedHeight?: number;
  sizeBytes?: number;
  format?: string;
  selectedQuality?: 'max' | 'uhd' | 'hd' | 'thumb';
  selectedFormat?: 'jpeg' | 'png' | 'webp';
  customFilename?: string;
  dateAdded?: string;
}

export interface DownloadHistoryItem {
  id: string;
  photo: ExtractedPhoto;
  downloadedAt: string;
  qualityUsed: string;
  formatUsed: string;
}

export interface ProcessingStatus {
  loading: boolean;
  message?: string;
  error?: string;
}
