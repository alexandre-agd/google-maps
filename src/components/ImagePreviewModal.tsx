import React from 'react';
import { X, Download, ExternalLink, Sliders } from 'lucide-react';
import { ExtractedPhoto } from '../types';

interface ImagePreviewModalProps {
  photo: ExtractedPhoto | null;
  onClose: () => void;
  onDownload: (photo: ExtractedPhoto) => void;
  onEdit: (photo: ExtractedPhoto) => void;
}

export const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({
  photo,
  onClose,
  onDownload,
  onEdit,
}) => {
  if (!photo) return null;

  return (
    <div className="fixed inset-0 z-50 bg-ink/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6 overflow-hidden">
      {/* Top Bar */}
      <div className="flex items-center justify-between text-cream z-10 bg-cream/5 backdrop-blur-md px-4 py-3 rounded-2xl border border-cream/15">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-cream truncate max-w-md">
            {photo.establishmentName || 'Aperçu Plein Écran'}
          </h2>
          <p className="text-xs text-vermillon font-mono">
            Qualité Native (=s0) • {photo.estimatedWidth && photo.estimatedHeight ? `${photo.estimatedWidth} × ${photo.estimatedHeight} px` : 'Ultra HD'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit(photo)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-cream/10 hover:bg-cream/20 text-cream border border-cream/15 flex items-center gap-1.5 transition-colors"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Éditer</span>
          </button>
          <button
            onClick={() => onDownload(photo)}
            className="px-4 py-1.5 rounded-lg text-xs font-bold bg-vermillon hover:bg-vermillon/90 text-cream flex items-center gap-1.5 shadow-lg shadow-vermillon/20 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Télécharger</span>
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-cream/10 hover:bg-cream/20 text-cream/70 hover:text-cream transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Image View */}
      <div className="flex-1 flex items-center justify-center p-2 sm:p-6 my-2 relative overflow-hidden">
        <img
          src={`/api/proxy-image?url=${encodeURIComponent(photo.maxQualityUrl || photo.hdUrl)}`}
          alt={photo.establishmentName || 'Google Maps Photo'}
          className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl border border-cream/10"
        />
      </div>

      {/* Bottom Footer Info */}
      <div className="bg-cream/5 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-cream/15 flex items-center justify-between text-xs text-cream/60">
        <span className="truncate">URL Source : {photo.originalInputUrl}</span>
        <a
          href={photo.maxQualityUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-vermillon hover:text-vermillon/80 font-medium flex items-center gap-1 flex-shrink-0"
        >
          <span>Ouvrir l'image brute</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
