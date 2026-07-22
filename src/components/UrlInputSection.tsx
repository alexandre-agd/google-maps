import React, { useState } from 'react';
import {
  Link2,
  Clipboard,
  ArrowRight,
  Sparkles,
  Layers,
  X,
  Info,
  CheckCircle2,
  FileImage,
  RefreshCw
} from 'lucide-react';

interface UrlInputSectionProps {
  onExtract: (urls: string[]) => void;
  loading: boolean;
  error?: string;
}

const SAMPLE_URLS = [
  {
    label: 'Photo Tour Eiffel',
    url: 'https://lh5.googleusercontent.com/p/AF1QipN9s-f49zH19f8H80z-m43p=w408-h288-k-no',
    desc: 'Lien d\'image directe Google Maps',
  },
  {
    label: 'Photo Le Train Bleu Paris',
    url: 'https://lh3.googleusercontent.com/p/AF1QipM5x2k8vS4eW-8q91xP0=s1360-w1080',
    desc: 'Format haute définition Google User Content',
  },
  {
    label: 'Lien court Google Maps',
    url: 'https://maps.app.goo.gl/v88zZ3fM2eX9',
    desc: 'Redirection automatique de fiche d\'établissement',
  },
];

export const UrlInputSection: React.FC<UrlInputSectionProps> = ({
  onExtract,
  loading,
  error,
}) => {
  const [isMultiMode, setIsMultiMode] = useState(false);
  const [singleUrl, setSingleUrl] = useState('');
  const [multiUrls, setMultiUrls] = useState('');

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        if (isMultiMode) {
          setMultiUrls((prev) => (prev ? `${prev}\n${text}` : text));
        } else {
          setSingleUrl(text);
        }
      }
    } catch (err) {
      console.warn('Clipboard read failed:', err);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isMultiMode) {
      const urls = multiUrls
        .split('\n')
        .map((u) => u.trim())
        .filter((u) => u.length > 0);
      if (urls.length > 0) {
        onExtract(urls);
      }
    } else {
      if (singleUrl.trim()) {
        onExtract([singleUrl.trim()]);
      }
    }
  };

  const handleSelectSample = (sampleUrl: string) => {
    setSingleUrl(sampleUrl);
    setIsMultiMode(false);
    onExtract([sampleUrl]);
  };

  return (
    <div id="url-input-section" className="w-full max-w-4xl mx-auto px-4 py-8">
      {/* Hero Badge & Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-4 text-vermillon kicker text-[11px]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Extraction haute résolution sans compression</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-medium text-ink tracking-tight leading-tight">
          Téléchargez les photos d'établissements{' '}
          <span className="text-vermillon">Google Maps</span>
        </h1>
        <p className="mt-3 text-sm sm:text-base text-ink/60 max-w-2xl mx-auto">
          Collez n'importe quel lien Google Maps (photo, fiche de lieu ou avis). Notre algorithme débloque la résolution maximale d'origine (100% qualité brute).
        </p>
      </div>

      {/* Main Input Box Container */}
      <div className="bg-white/70 border border-ink/15 rounded-2xl p-4 sm:p-6 shadow-xl shadow-ink/5">
        {/* Input Mode Selector Tabs */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-ink/10">
          <div className="flex items-center gap-1 bg-ink/5 p-1 rounded-xl border border-ink/10">
            <button
              type="button"
              onClick={() => setIsMultiMode(false)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                !isMultiMode
                  ? 'bg-ink text-cream shadow-md'
                  : 'text-ink/50 hover:text-ink'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Lien Unique</span>
            </button>
            <button
              type="button"
              onClick={() => setIsMultiMode(true)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                isMultiMode
                  ? 'bg-ink text-cream shadow-md'
                  : 'text-ink/50 hover:text-ink'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Mode Lots (Multi-URLs)</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handlePaste}
            className="flex items-center gap-1.5 text-xs font-medium text-ink/70 hover:text-ink bg-ink/5 hover:bg-ink/10 px-3 py-1.5 rounded-lg border border-ink/15 transition-colors"
          >
            <Clipboard className="w-3.5 h-3.5" />
            <span>Coller du presse-papier</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isMultiMode ? (
            <div className="relative flex items-center">
              <div className="absolute left-4 text-ink/40 pointer-events-none">
                <Link2 className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={singleUrl}
                onChange={(e) => setSingleUrl(e.target.value)}
                placeholder="Ex: https://lh5.googleusercontent.com/p/AF1QipN... ou https://maps.app.goo.gl/..."
                className="w-full pl-12 pr-28 py-4 bg-white border border-ink/20 rounded-xl text-ink placeholder-ink/35 text-sm focus:outline-none focus:ring-2 focus:ring-vermillon/30 focus:border-vermillon transition-all"
              />
              {singleUrl && (
                <button
                  type="button"
                  onClick={() => setSingleUrl('')}
                  className="absolute right-28 p-1 text-ink/40 hover:text-ink/70 transition-colors"
                  title="Effacer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                disabled={loading || !singleUrl.trim()}
                className="absolute right-2 px-5 py-2.5 bg-vermillon hover:bg-vermillon/90 disabled:opacity-50 disabled:cursor-not-allowed text-cream text-xs sm:text-sm font-bold rounded-lg flex items-center gap-2 shadow-lg shadow-vermillon/20 transition-all active:scale-95"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Traitement...</span>
                  </>
                ) : (
                  <>
                    <span>Extraire</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <textarea
                rows={4}
                value={multiUrls}
                onChange={(e) => setMultiUrls(e.target.value)}
                placeholder="Collez plusieurs liens Google Maps (un lien par ligne) :&#10;https://lh5.googleusercontent.com/p/...&#10;https://maps.app.goo.gl/...&#10;https://www.google.com/maps/place/..."
                className="w-full p-4 bg-white border border-ink/20 rounded-xl text-ink placeholder-ink/35 text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-vermillon/30 focus:border-vermillon transition-all"
              />
              <div className="flex justify-between items-center">
                <span className="text-xs text-ink/60">
                  {multiUrls.split('\n').filter((u) => u.trim()).length} lien(s) détecté(s)
                </span>
                <button
                  type="submit"
                  disabled={loading || !multiUrls.trim()}
                  className="px-6 py-2.5 bg-vermillon hover:bg-vermillon/90 disabled:opacity-50 disabled:cursor-not-allowed text-cream text-xs sm:text-sm font-bold rounded-xl flex items-center gap-2 shadow-lg shadow-vermillon/20 transition-all"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Extraction en cours...</span>
                    </>
                  ) : (
                    <>
                      <Layers className="w-4 h-4" />
                      <span>Extraire le lot complet</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </form>

        {/* Error Alert */}
        {error && (
          <div className="mt-4 p-3.5 bg-red-50 border border-red-300 rounded-xl flex items-start gap-3 text-red-800 text-xs sm:text-sm">
            <Info className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-700">Erreur d'extraction</p>
              <p className="mt-0.5 text-red-700/90">{error}</p>
            </div>
          </div>
        )}

        {/* Supported formats / badges */}
        <div className="mt-5 pt-4 border-t border-ink/10 flex flex-wrap items-center justify-between gap-3 text-xs text-ink/60">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-ink/50 font-medium">Formats acceptés :</span>
            <span className="px-2 py-0.5 rounded-md bg-ink/5 text-ink/70 border border-ink/15">lh3/lh5.googleusercontent.com</span>
            <span className="px-2 py-0.5 rounded-md bg-ink/5 text-ink/70 border border-ink/15">maps.app.goo.gl</span>
            <span className="px-2 py-0.5 rounded-md bg-ink/5 text-ink/70 border border-ink/15">Photos Fiches & Avis</span>
          </div>
          <div className="flex items-center gap-1.5 text-ink/70 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Bypass de limitation de taille</span>
          </div>
        </div>
      </div>

      {/* Quick Sample Links */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <span className="kicker text-[11px] text-ink/60 flex items-center gap-1.5">
            <FileImage className="w-3.5 h-3.5 text-vermillon" />
            Tester instantanément avec des exemples :
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {SAMPLE_URLS.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectSample(sample.url)}
              className="text-left p-3 rounded-xl bg-white/60 hover:bg-ink/5 border border-ink/15 hover:border-vermillon/40 transition-all duration-200 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink group-hover:text-vermillon transition-colors">
                  {sample.label}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-ink/40 group-hover:text-vermillon transform group-hover:translate-x-1 transition-all" />
              </div>
              <p className="text-[11px] text-ink/60 mt-1 line-clamp-1">{sample.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
