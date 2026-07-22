import React from 'react';
import { X, History, Trash2, Download } from 'lucide-react';
import { DownloadHistoryItem } from '../types';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: DownloadHistoryItem[];
  onClearHistory: () => void;
  onRedownload: (item: DownloadHistoryItem) => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onClearHistory,
  onRedownload,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-md flex justify-end">
      <div className="bg-cream border-l border-ink/15 w-full max-w-md h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        {/* Drawer Header */}
        <div className="p-4 border-b border-ink/15 flex items-center justify-between bg-ink text-cream">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-vermillon" />
            <h2 className="text-base font-bold">Historique des Téléchargements</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-cream/70 hover:text-cream bg-cream/10 hover:bg-cream/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {history.length === 0 ? (
            <div className="text-center py-12 text-ink/50">
              <History className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm font-medium">Aucun téléchargement dans cet historique.</p>
              <p className="text-xs text-ink/40 mt-1">
                Les photos téléchargées apparaîtront ici pour un accès rapide.
              </p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="bg-white/70 border border-ink/15 rounded-xl p-3 flex items-center justify-between gap-3 group hover:border-ink/30 transition-colors"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <img
                    src={`/api/proxy-image?url=${encodeURIComponent(item.photo.thumbUrl)}`}
                    alt="Miniature"
                    className="w-12 h-12 rounded-lg object-cover bg-ink/5 border border-ink/15 flex-shrink-0"
                  />
                  <div className="overflow-hidden text-xs">
                    <span className="font-bold text-ink block truncate">
                      {item.photo.establishmentName || 'Photo Google Maps'}
                    </span>
                    <span className="text-[10px] text-ink/50 flex items-center gap-1 mt-0.5">
                      <span>Qualité : {item.qualityUsed.toUpperCase()}</span> •
                      <span>{new Date(item.downloadedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRedownload(item)}
                  className="p-2 rounded-lg bg-vermillon/10 hover:bg-vermillon text-vermillon hover:text-cream border border-vermillon/30 transition-colors flex-shrink-0"
                  title="Télécharger à nouveau"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer */}
        {history.length > 0 && (
          <div className="p-4 border-t border-ink/15 bg-white/70 flex justify-between items-center">
            <span className="text-xs text-ink/60">{history.length} fichier(s) enregistrés</span>
            <button
              onClick={onClearHistory}
              className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Effacer l'historique</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
