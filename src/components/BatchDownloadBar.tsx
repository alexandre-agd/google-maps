import React, { useState } from 'react';
import { Download, Archive, Trash2, RefreshCw } from 'lucide-react';
import JSZip from 'jszip';
import { ExtractedPhoto } from '../types';

interface BatchDownloadBarProps {
  photos: ExtractedPhoto[];
  onClearAll: () => void;
  onRecordHistory: (photo: ExtractedPhoto, quality: string, format: string) => void;
}

export const BatchDownloadBar: React.FC<BatchDownloadBarProps> = ({
  photos,
  onClearAll,
  onRecordHistory,
}) => {
  const [isZipping, setIsZipping] = useState(false);
  const [zipProgress, setZipProgress] = useState<number>(0);
  const [globalQuality, setGlobalQuality] = useState<'max' | 'uhd' | 'hd'>('max');

  if (photos.length < 2) return null;

  const handleDownloadZip = async () => {
    setIsZipping(true);
    setZipProgress(0);

    try {
      const zip = new JSZip();
      const folderName = 'photos-google-maps';
      const folder = zip.folder(folderName) || zip;

      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        let targetUrl = photo.maxQualityUrl;
        if (globalQuality === 'uhd') targetUrl = photo.uhdUrl;
        if (globalQuality === 'hd') targetUrl = photo.hdUrl;

        try {
          const resp = await fetch(`/api/proxy-image?url=${encodeURIComponent(targetUrl)}`);
          if (resp.ok) {
            const blob = await resp.blob();
            const cleanName = (photo.establishmentName || `photo-${i + 1}`)
              .toLowerCase()
              .replace(/[^a-z0-9_-]/g, '_')
              .replace(/_+/g, '_');
            folder.file(`${cleanName}_${i + 1}.jpg`, blob);
            onRecordHistory(photo, globalQuality, 'jpeg');
          }
        } catch (e) {
          console.warn(`Failed to zip image ${i}:`, e);
        }

        setZipProgress(Math.round(((i + 1) / photos.length) * 100));
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const downloadUrl = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `google-maps-photos-lot-${Date.now()}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error('ZIP generation error:', err);
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="fixed bottom-6 inset-x-4 max-w-3xl mx-auto z-40 bg-ink/95 backdrop-blur-xl border border-vermillon/30 p-4 rounded-2xl shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 animate-in slide-in-from-bottom duration-300">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-vermillon/15 text-vermillon border border-vermillon/30">
          <Archive className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-sm text-cream">
              Lot de {photos.length} photos extraites
            </span>
          </div>
          <p className="text-xs text-cream/60">
            Téléchargez toutes les images regroupées dans une archive .ZIP
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
        {/* Preset selector */}
        <select
          value={globalQuality}
          onChange={(e) => setGlobalQuality(e.target.value as any)}
          className="bg-cream border border-cream/20 text-xs text-ink rounded-lg px-2.5 py-2 font-medium focus:outline-none"
        >
          <option value="max">Qualité Max (=s0)</option>
          <option value="uhd">4K Ultra HD</option>
          <option value="hd">Full HD 1080p</option>
        </select>

        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={isZipping}
          className="px-4 py-2 bg-vermillon hover:bg-vermillon/90 text-cream font-extrabold text-xs sm:text-sm rounded-xl flex items-center gap-2 shadow-lg shadow-vermillon/20 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
        >
          {isZipping ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Création ZIP ({zipProgress}%)...</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>Tout Télécharger (.ZIP)</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onClearAll}
          className="p-2 bg-cream/10 hover:bg-cream/20 text-cream/60 hover:text-red-400 rounded-xl border border-cream/15 transition-colors"
          title="Vider la liste"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
