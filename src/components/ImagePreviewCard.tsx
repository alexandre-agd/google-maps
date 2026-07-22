import React, { useState } from 'react';
import {
  Download,
  Sparkles,
  Maximize2,
  Sliders,
  Copy,
  Check,
  FileText,
  Trash2,
} from 'lucide-react';
import { ExtractedPhoto } from '../types';

interface ImagePreviewCardProps {
  photo: ExtractedPhoto;
  onDownload: (photo: ExtractedPhoto, quality: 'max' | 'uhd' | 'hd' | 'thumb', format: 'jpeg' | 'png' | 'webp', filename: string) => void;
  onEdit: (photo: ExtractedPhoto) => void;
  onPreview: (photo: ExtractedPhoto) => void;
  onRemove?: (id: string) => void;
}

export const ImagePreviewCard: React.FC<ImagePreviewCardProps> = ({
  photo,
  onDownload,
  onEdit,
  onPreview,
  onRemove,
}) => {
  const [quality, setQuality] = useState<'max' | 'uhd' | 'hd' | 'thumb'>(photo.selectedQuality || 'max');
  const [format, setFormat] = useState<'jpeg' | 'png' | 'webp'>(photo.selectedFormat || 'jpeg');
  const [filename, setFilename] = useState<string>(
    photo.customFilename || photo.establishmentName || 'google-maps-photo'
  );
  const [copied, setCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Determine active target URL based on quality
  const getActiveUrl = () => {
    switch (quality) {
      case 'max':
        return photo.maxQualityUrl;
      case 'uhd':
        return photo.uhdUrl;
      case 'hd':
        return photo.hdUrl;
      case 'thumb':
        return photo.thumbUrl;
      default:
        return photo.maxQualityUrl;
    }
  };

  const handleDownloadClick = async () => {
    setIsDownloading(true);
    try {
      await onDownload(photo, quality, format, filename);
    } finally {
      setTimeout(() => setIsDownloading(false), 800);
    }
  };

  const handleCopyUrl = () => {
    const activeUrl = getActiveUrl();
    navigator.clipboard.writeText(activeUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white/70 border border-ink/15 rounded-2xl overflow-hidden shadow-lg shadow-ink/5 hover:border-ink/30 transition-all duration-300 flex flex-col group">
      {/* Top Image Preview Box */}
      <div className="relative aspect-[16/10] bg-ink/5 overflow-hidden flex items-center justify-center">
        {/* Quality Tag */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-ink/90 backdrop-blur-md text-cream text-xs font-bold shadow-lg">
          <Sparkles className="w-3.5 h-3.5 text-vermillon" />
          <span>Qualité Native =s0</span>
        </div>

        {/* Action badges on image */}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPreview(photo)}
            className="p-2 rounded-lg bg-ink/90 hover:bg-ink text-cream/80 hover:text-cream backdrop-blur-md transition-all shadow-md"
            title="Agrandir la photo"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          {onRemove && (
            <button
              type="button"
              onClick={() => onRemove(photo.id)}
              className="p-2 rounded-lg bg-ink/90 hover:bg-red-700 text-cream/70 hover:text-cream backdrop-blur-md transition-all shadow-md"
              title="Supprimer de la liste"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Image Display */}
        <img
          src={`/api/proxy-image?url=${encodeURIComponent(photo.thumbUrl || photo.hdUrl)}`}
          alt={photo.establishmentName || 'Photo Google Maps'}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Bottom overlay info */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-ink via-ink/70 to-transparent p-3 pt-6 flex items-end justify-between">
          <div className="text-xs text-cream/90 font-medium truncate max-w-[70%]">
            <span className="text-cream font-bold block truncate">
              {photo.establishmentName || 'Établissement Google Maps'}
            </span>
          </div>
          <div className="text-[11px] font-mono text-cream bg-ink/80 px-2 py-0.5 rounded border border-cream/20">
            {photo.estimatedWidth && photo.estimatedHeight
              ? `${photo.estimatedWidth} × ${photo.estimatedHeight} px`
              : 'Résolution Max'}
          </div>
        </div>
      </div>

      {/* Card Body - Download Configuration */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-4">
        {/* Filename Input */}
        <div>
          <label className="block text-xs font-semibold text-ink/60 mb-1 flex items-center gap-1">
            <FileText className="w-3.5 h-3.5 text-vermillon" />
            Nom du fichier téléchargé :
          </label>
          <input
            type="text"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            className="w-full px-3 py-2 bg-cream border border-ink/15 rounded-lg text-xs font-medium text-ink placeholder-ink/35 focus:outline-none focus:border-vermillon transition-colors"
            placeholder="Nom de l'image..."
          />
        </div>

        {/* Quality Selector */}
        <div>
          <label className="block text-xs font-semibold text-ink/60 mb-1">
            Résolution souhaitée :
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setQuality('max')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center justify-between border transition-all ${
                quality === 'max'
                  ? 'bg-ink text-cream border-ink shadow-sm'
                  : 'bg-cream text-ink/60 border-ink/15 hover:text-ink'
              }`}
            >
              <span className="truncate">Max (Original)</span>
              <span className="text-[10px] opacity-75 font-mono">=s0</span>
            </button>
            <button
              type="button"
              onClick={() => setQuality('uhd')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center justify-between border transition-all ${
                quality === 'uhd'
                  ? 'bg-ink text-cream border-ink shadow-sm'
                  : 'bg-cream text-ink/60 border-ink/15 hover:text-ink'
              }`}
            >
              <span>4K Ultra HD</span>
              <span className="text-[10px] opacity-75 font-mono">2160p</span>
            </button>
            <button
              type="button"
              onClick={() => setQuality('hd')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center justify-between border transition-all ${
                quality === 'hd'
                  ? 'bg-ink text-cream border-ink shadow-sm'
                  : 'bg-cream text-ink/60 border-ink/15 hover:text-ink'
              }`}
            >
              <span>Full HD</span>
              <span className="text-[10px] opacity-75 font-mono">1080p</span>
            </button>
            <button
              type="button"
              onClick={() => setQuality('thumb')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center justify-between border transition-all ${
                quality === 'thumb'
                  ? 'bg-ink text-cream border-ink shadow-sm'
                  : 'bg-cream text-ink/60 border-ink/15 hover:text-ink'
              }`}
            >
              <span>Miniature</span>
              <span className="text-[10px] opacity-75 font-mono">600p</span>
            </button>
          </div>
        </div>

        {/* Format Selector */}
        <div>
          <label className="block text-xs font-semibold text-ink/60 mb-1">
            Format d'exportation :
          </label>
          <div className="flex items-center gap-1.5 bg-cream p-1 rounded-lg border border-ink/15">
            {(['jpeg', 'png', 'webp'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormat(fmt)}
                className={`flex-1 py-1 rounded text-xs font-bold uppercase transition-all ${
                  format === fmt
                    ? 'bg-ink text-cream shadow'
                    : 'text-ink/50 hover:text-ink'
                }`}
              >
                {fmt === 'jpeg' ? 'JPG' : fmt}
              </button>
            ))}
          </div>
        </div>

        {/* Additional Tools & Primary Download Button */}
        <div className="space-y-2 pt-2 border-t border-ink/10">
          <button
            type="button"
            onClick={handleDownloadClick}
            disabled={isDownloading}
            className="w-full py-3 px-4 bg-vermillon hover:bg-vermillon/90 text-cream font-extrabold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-vermillon/20 transition-all active:scale-98 cursor-pointer"
          >
            <Download className={`w-4 h-4 ${isDownloading ? 'animate-bounce' : ''}`} />
            <span>{isDownloading ? 'Téléchargement...' : 'Télécharger l\'Image'}</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onEdit(photo)}
              className="py-1.5 px-2 bg-cream hover:bg-ink/5 text-ink/70 rounded-lg text-xs font-medium border border-ink/15 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Sliders className="w-3.5 h-3.5 text-vermillon" />
              <span>Retoucher</span>
            </button>

            <button
              type="button"
              onClick={handleCopyUrl}
              className="py-1.5 px-2 bg-cream hover:bg-ink/5 text-ink/70 rounded-lg text-xs font-medium border border-ink/15 flex items-center justify-center gap-1.5 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-vermillon" />
                  <span className="text-vermillon">Copié !</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-ink/50" />
                  <span>Copier URL</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
