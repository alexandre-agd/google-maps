import React from 'react';
import { History, HelpCircle } from 'lucide-react';

interface NavbarProps {
  historyCount: number;
  onOpenHistory: () => void;
  onOpenInstructions: () => void;
  onScrollToInput: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  historyCount,
  onOpenHistory,
  onOpenInstructions,
  onScrollToInput,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-ink text-cream border-b border-vermillon">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Dodai Studio lockup */}
        <div
          onClick={onScrollToInput}
          className="flex items-center gap-4 cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <span className="font-jp text-xl leading-none group-hover:text-vermillon transition-colors">
              土台
            </span>
            <span className="w-px h-5 bg-cream/30" />
            <span className="font-sans font-semibold text-sm tracking-[0.4em] uppercase">
              Dodai Studio
            </span>
          </div>
          <span className="hidden md:block w-px h-8 bg-cream/20" />
          <div className="hidden md:block">
            <p className="text-xs text-cream/60">
              Extracteur Photos Google Maps
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onOpenInstructions}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-cream/80 hover:text-cream bg-cream/5 hover:bg-cream/10 border border-cream/15 transition-colors"
            title="Guide d'utilisation"
          >
            <HelpCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Comment ça marche ?</span>
          </button>

          <button
            onClick={onOpenHistory}
            className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-cream/80 hover:text-cream bg-cream/5 hover:bg-cream/10 border border-cream/15 transition-colors"
            title="Historique des téléchargements"
          >
            <History className="w-4 h-4" />
            <span className="hidden sm:inline">Historique</span>
            {historyCount > 0 && (
              <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold leading-none text-cream bg-vermillon rounded-full">
                {historyCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
