import React from 'react';
import { MousePointer, Smartphone, Sparkles, Info, ShieldCheck, Zap } from 'lucide-react';

interface InstructionsSectionProps {
  onClose?: () => void;
}

export const InstructionsSection: React.FC<InstructionsSectionProps> = ({ onClose }) => {
  return (
    <div className="bg-white/70 border border-ink/15 rounded-2xl p-6 shadow-xl shadow-ink/5 max-w-4xl mx-auto my-8">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-ink/10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-vermillon/10 border border-vermillon/20 text-vermillon">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-display font-medium text-ink">Comment copier un lien Google Maps ?</h2>
            <p className="text-xs text-ink/60">Guide rapide étape par étape pour ordinateur et mobile</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-xs text-ink/60 hover:text-ink px-3 py-1.5 rounded-lg bg-ink/5 border border-ink/15"
          >
            Fermer
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Desktop instructions */}
        <div className="bg-cream p-5 rounded-xl border border-ink/15 space-y-4">
          <div className="flex items-center gap-2 text-ink font-bold text-sm">
            <MousePointer className="w-4 h-4 text-vermillon" />
            <span>Sur Ordinateur (Navigateur Web)</span>
          </div>

          <ol className="space-y-3 text-xs text-ink/80">
            <li className="flex items-start gap-2.5">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-ink/10 text-ink font-bold flex items-center justify-center text-[11px]">
                1
              </span>
              <span>
                Ouvrez <strong>Google Maps</strong> et recherchez l'établissement souhaité (ex: restaurant, hôtel, monument).
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-ink/10 text-ink font-bold flex items-center justify-center text-[11px]">
                2
              </span>
              <span>
                Cliquez sur la galerie photo du lieu ou sur une photo spécifique d'un avis.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-ink/10 text-ink font-bold flex items-center justify-center text-[11px]">
                3
              </span>
              <span>
                Faites un <strong>clic droit</strong> sur la photo et choisissez <strong>"Copier l'adresse de l'image"</strong> (ou copiez simplement l'URL de la page).
              </span>
            </li>
          </ol>
        </div>

        {/* Mobile instructions */}
        <div className="bg-cream p-5 rounded-xl border border-ink/15 space-y-4">
          <div className="flex items-center gap-2 text-ink font-bold text-sm">
            <Smartphone className="w-4 h-4 text-vermillon" />
            <span>Sur Smartphone (Application & Chrome)</span>
          </div>

          <ol className="space-y-3 text-xs text-ink/80">
            <li className="flex items-start gap-2.5">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-ink/10 text-ink font-bold flex items-center justify-center text-[11px]">
                1
              </span>
              <span>
                Dans l'application <strong>Google Maps</strong>, appuyez sur la photo de l'établissement que vous voulez télécharger.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-ink/10 text-ink font-bold flex items-center justify-center text-[11px]">
                2
              </span>
              <span>
                Appuyez sur l'icône <strong>"Partager"</strong> (trois points ou flèche) en haut à droite.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-ink/10 text-ink font-bold flex items-center justify-center text-[11px]">
                3
              </span>
              <span>
                Sélectionnez <strong>"Copier le lien"</strong> puis collez-le directement dans cette application.
              </span>
            </li>
          </ol>
        </div>
      </div>

      {/* Feature Highlights */}
      <div className="mt-6 pt-5 border-t border-ink/10 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="flex items-center gap-2 text-ink/80 bg-cream p-3 rounded-lg border border-ink/15">
          <Zap className="w-4 h-4 text-vermillon flex-shrink-0" />
          <span>Qualité Native Maximale (Paramètre =s0)</span>
        </div>
        <div className="flex items-center gap-2 text-ink/80 bg-cream p-3 rounded-lg border border-ink/15">
          <ShieldCheck className="w-4 h-4 text-vermillon flex-shrink-0" />
          <span>Téléchargement direct sans filigrane</span>
        </div>
        <div className="flex items-center gap-2 text-ink/80 bg-cream p-3 rounded-lg border border-ink/15">
          <Sparkles className="w-4 h-4 text-vermillon flex-shrink-0" />
          <span>Conversion instantanée JPG / PNG / WEBP</span>
        </div>
      </div>
    </div>
  );
};
