import React, { useState, useEffect } from 'react';
import { 
  Navbar 
} from './components/Navbar';
import { 
  UrlInputSection 
} from './components/UrlInputSection';
import { 
  ImagePreviewCard 
} from './components/ImagePreviewCard';
import { 
  InstructionsSection 
} from './components/InstructionsSection';
import { 
  BatchDownloadBar 
} from './components/BatchDownloadBar';
import { 
  HistoryDrawer 
} from './components/HistoryDrawer';
import { 
  ImageEditorModal 
} from './components/ImageEditorModal';
import { 
  ImagePreviewModal 
} from './components/ImagePreviewModal';
import { 
  ExtractedPhoto, 
  DownloadHistoryItem 
} from './types';
import {
  CheckCircle2,
  Trash2,
  Image as ImageIcon,
  ArrowDown
} from 'lucide-react';

export default function App() {
  const [extractedPhotos, setExtractedPhotos] = useState<ExtractedPhoto[]>([]);
  const [history, setHistory] = useState<DownloadHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  
  // Modals & Drawers
  const [showHistory, setShowHistory] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [photoToEdit, setPhotoToEdit] = useState<ExtractedPhoto | null>(null);
  const [photoToPreview, setPhotoToPreview] = useState<ExtractedPhoto | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load history from localStorage on startup
  useEffect(() => {
    try {
      const saved = localStorage.getItem('gmaps_download_history');
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.warn('Could not load history from localStorage:', e);
    }
  }, []);

  const saveHistory = (newItem: DownloadHistoryItem) => {
    const updated = [newItem, ...history.filter((h) => h.id !== newItem.id)].slice(0, 50);
    setHistory(updated);
    try {
      localStorage.setItem('gmaps_download_history', JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not save history:', e);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Handle URL extraction from server
  const handleExtract = async (urls: string[]) => {
    setLoading(true);
    setError(undefined);

    try {
      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ urls }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Impossible d\'extraire la photo depuis ce lien.');
      }

      if (data.photos && data.photos.length > 0) {
        // Prepend newly extracted photos
        setExtractedPhotos((prev) => [...data.photos, ...prev]);
        showToast(`✨ ${data.photos.length} photo(s) extraite(s) avec succès !`);
        
        // Scroll smoothly to results
        setTimeout(() => {
          document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        setError('Aucune photo n\'a pu être trouvée à cette adresse Google Maps.');
      }
    } catch (err: any) {
      console.error('Extraction failed:', err);
      setError(err.message || 'Une erreur est survenue lors de l\'extraction.');
    } finally {
      setLoading(false);
    }
  };

  // Trigger file download via backend header
  const handleDownloadPhoto = async (
    photo: ExtractedPhoto,
    quality: 'max' | 'uhd' | 'hd' | 'thumb',
    format: 'jpeg' | 'png' | 'webp',
    filename: string
  ) => {
    let targetUrl = photo.maxQualityUrl;
    if (quality === 'uhd') targetUrl = photo.uhdUrl;
    if (quality === 'hd') targetUrl = photo.hdUrl;
    if (quality === 'thumb') targetUrl = photo.thumbUrl;

    const downloadEndpoint = `/api/download?url=${encodeURIComponent(
      targetUrl
    )}&filename=${encodeURIComponent(filename)}&format=${format}`;

    // Create invisible anchor to trigger browser download
    const link = document.createElement('a');
    link.href = downloadEndpoint;
    link.download = `${filename}.${format === 'jpeg' ? 'jpg' : format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Save in history
    const historyItem: DownloadHistoryItem = {
      id: `history-${Date.now()}`,
      photo: { ...photo, selectedQuality: quality, selectedFormat: format, customFilename: filename },
      downloadedAt: new Date().toISOString(),
      qualityUsed: quality,
      formatUsed: format,
    };
    saveHistory(historyItem);
    showToast(`🚀 Téléchargement démarré : ${filename}.${format === 'jpeg' ? 'jpg' : format}`);
  };

  // Handle edited image canvas download
  const handleDownloadEdited = (dataUrl: string, filename: string, format: string) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${filename}_retouche.${format === 'jpeg' ? 'jpg' : format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setPhotoToEdit(null);
    showToast(`🎨 Photo retouchée téléchargée !`);
  };

  const handleRemovePhoto = (id: string) => {
    setExtractedPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleClearAllPhotos = () => {
    setExtractedPhotos([]);
    showToast('Liste réinitialisée.');
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem('gmaps_download_history');
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
    showToast('Historique effacé.');
  };

  return (
    <div className="min-h-screen bg-cream text-ink flex flex-col font-sans selection:bg-vermillon selection:text-cream pb-24">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-ink text-cream px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-2xl flex items-center gap-2 border border-vermillon/40 animate-in fade-in slide-in-from-top-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-vermillon flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation Bar */}
      <Navbar
        historyCount={history.length}
        onOpenHistory={() => setShowHistory(true)}
        onOpenInstructions={() => setShowInstructions(true)}
        onScrollToInput={() => {
          document.getElementById('url-input-section')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      <main className="flex-1">
        {/* Main Input Hero Section */}
        <UrlInputSection
          onExtract={handleExtract}
          loading={loading}
          error={error}
        />

        {/* Collapsible Instructions Guide */}
        {showInstructions && (
          <div className="px-4">
            <InstructionsSection onClose={() => setShowInstructions(false)} />
          </div>
        )}

        {/* Results Gallery Section */}
        <div id="results-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {extractedPhotos.length > 0 ? (
            <div>
              {/* Results Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-ink/15">
                <div>
                  <h2 className="text-xl sm:text-2xl font-display font-medium text-ink flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-vermillon" />
                    <span>Photos extraites ({extractedPhotos.length})</span>
                  </h2>
                  <p className="text-xs text-ink/60 mt-1">
                    Sélectionnez la résolution souhaitée pour chaque image et téléchargez-la directement.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleClearAllPhotos}
                  className="px-3 py-1.5 rounded-lg bg-cream hover:bg-red-50 text-ink/50 hover:text-red-600 border border-ink/15 hover:border-red-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Tout effacer</span>
                </button>
              </div>

              {/* Photo Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {extractedPhotos.map((photo) => (
                  <ImagePreviewCard
                    key={photo.id}
                    photo={photo}
                    onDownload={(p, q, f, name) => handleDownloadPhoto(p, q, f, name)}
                    onEdit={(p) => setPhotoToEdit(p)}
                    onPreview={(p) => setPhotoToPreview(p)}
                    onRemove={handleRemovePhoto}
                  />
                ))}
              </div>
            </div>
          ) : (
            !loading && (
              <div className="text-center py-12 px-4 border border-dashed border-ink/20 rounded-2xl bg-ink/[0.03]">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-vermillon/10 border border-vermillon/20 flex items-center justify-center text-vermillon">
                  <ArrowDown className="w-8 h-8 animate-bounce" />
                </div>
                <h3 className="text-base font-bold text-ink">
                  Aucune photo chargée pour le moment
                </h3>
                <p className="text-xs text-ink/60 max-w-md mx-auto mt-1">
                  Collez l'URL d'une image ou d'un établissement Google Maps dans le champ ci-dessus pour afficher et télécharger la photo en résolution originale.
                </p>
              </div>
            )
          )}
        </div>
      </main>

      {/* Floating Batch Download Bar when multiple photos extracted */}
      <BatchDownloadBar
        photos={extractedPhotos}
        onClearAll={handleClearAllPhotos}
        onRecordHistory={(p, q, f) => {
          saveHistory({
            id: `history-${Date.now()}-${Math.random()}`,
            photo: p,
            downloadedAt: new Date().toISOString(),
            qualityUsed: q,
            formatUsed: f,
          });
        }}
      />

      {/* History Drawer */}
      <HistoryDrawer
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        history={history}
        onClearHistory={handleClearHistory}
        onRedownload={(item) => {
          handleDownloadPhoto(
            item.photo,
            (item.qualityUsed as any) || 'max',
            (item.formatUsed as any) || 'jpeg',
            item.photo.customFilename || 'google-maps-photo'
          );
        }}
      />

      {/* Image Editor Modal */}
      {photoToEdit && (
        <ImageEditorModal
          photo={photoToEdit}
          onClose={() => setPhotoToEdit(null)}
          onDownloadEdited={handleDownloadEdited}
        />
      )}

      {/* Image Lightbox Preview Modal */}
      {photoToPreview && (
        <ImagePreviewModal
          photo={photoToPreview}
          onClose={() => setPhotoToPreview(null)}
          onDownload={(p) =>
            handleDownloadPhoto(
              p,
              p.selectedQuality || 'max',
              p.selectedFormat || 'jpeg',
              p.customFilename || p.establishmentName || 'google-maps-photo'
            )
          }
          onEdit={(p) => {
            setPhotoToPreview(null);
            setPhotoToEdit(p);
          }}
        />
      )}
    </div>
  );
}
