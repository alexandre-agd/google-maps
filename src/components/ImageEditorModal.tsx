import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  RotateCw, 
  FlipHorizontal, 
  FlipVertical, 
  Sun, 
  Contrast, 
  Palette, 
  Download,
  RefreshCw,
  Sliders
} from 'lucide-react';
import { ExtractedPhoto } from '../types';

interface ImageEditorModalProps {
  photo: ExtractedPhoto | null;
  onClose: () => void;
  onDownloadEdited: (dataUrl: string, filename: string, format: string) => void;
}

export const ImageEditorModal: React.FC<ImageEditorModalProps> = ({
  photo,
  onClose,
  onDownloadEdited,
}) => {
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [saturation, setSaturation] = useState<number>(100);
  const [format, setFormat] = useState<'jpeg' | 'png' | 'webp'>('jpeg');
  const [filename, setFilename] = useState<string>('');
  const [loadingImg, setLoadingImg] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (photo) {
      setFilename(`${photo.establishmentName || 'google-maps-photo'}-modifie`);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = `/api/proxy-image?url=${encodeURIComponent(photo.maxQualityUrl || photo.hdUrl)}`;
      img.onload = () => {
        imageRef.current = img;
        setLoadingImg(false);
        renderCanvas();
      };
    }
  }, [photo]);

  useEffect(() => {
    if (!loadingImg && imageRef.current) {
      renderCanvas();
    }
  }, [rotation, flipH, flipV, brightness, contrast, saturation, loadingImg]);

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const is90or270 = rotation % 180 !== 0;
    const width = is90or270 ? img.naturalHeight : img.naturalWidth;
    const height = is90or270 ? img.naturalWidth : img.naturalHeight;

    canvas.width = width;
    canvas.height = height;

    ctx.clearRect(0, 0, width, height);

    // Filter settings
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;

    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    ctx.restore();
  };

  const handleReset = () => {
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const mimeType = format === 'png' ? 'image/png' : format === 'webp' ? 'image/webp' : 'image/jpeg';
    const dataUrl = canvas.toDataURL(mimeType, 0.95);
    onDownloadEdited(dataUrl, filename, format);
  };

  if (!photo) return null;

  return (
    <div className="fixed inset-0 z-50 bg-ink/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-cream border border-ink/15 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 border-b border-ink/15 flex items-center justify-between bg-ink text-cream">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-vermillon" />
            <h2 className="text-sm sm:text-base font-bold">
              Éditer & Retoucher la Photo
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-cream/70 hover:text-cream bg-cream/10 hover:bg-cream/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Canvas Preview Area */}
          <div className="lg:col-span-2 bg-ink/5 rounded-xl border border-ink/15 p-4 flex flex-col items-center justify-center min-h-[300px] relative overflow-hidden">
            {loadingImg ? (
              <div className="flex flex-col items-center gap-2 text-ink/60">
                <RefreshCw className="w-8 h-8 animate-spin text-vermillon" />
                <span className="text-xs font-medium">Chargement de la photo...</span>
              </div>
            ) : (
              <canvas
                ref={canvasRef}
                className="max-w-full max-h-[50vh] object-contain rounded shadow-lg border border-ink/15"
              />
            )}
          </div>

          {/* Right Editing Controls */}
          <div className="space-y-5 bg-white/60 p-4 rounded-xl border border-ink/15">
            {/* Transformations */}
            <div>
              <span className="kicker text-[11px] text-ink/60 block mb-2">
                Orientation & Miroir
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="py-2 px-3 bg-cream hover:bg-ink/5 border border-ink/15 rounded-lg text-xs font-semibold text-ink flex flex-col items-center gap-1 transition-colors"
                >
                  <RotateCw className="w-4 h-4 text-vermillon" />
                  <span>Pivot 90°</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipH(!flipH)}
                  className={`py-2 px-3 border rounded-lg text-xs font-semibold flex flex-col items-center gap-1 transition-colors ${
                    flipH
                      ? 'bg-ink text-cream border-ink'
                      : 'bg-cream hover:bg-ink/5 border-ink/15 text-ink'
                  }`}
                >
                  <FlipHorizontal className="w-4 h-4" />
                  <span>Miroir H</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipV(!flipV)}
                  className={`py-2 px-3 border rounded-lg text-xs font-semibold flex flex-col items-center gap-1 transition-colors ${
                    flipV
                      ? 'bg-ink text-cream border-ink'
                      : 'bg-cream hover:bg-ink/5 border-ink/15 text-ink'
                  }`}
                >
                  <FlipVertical className="w-4 h-4" />
                  <span>Miroir V</span>
                </button>
              </div>
            </div>

            {/* Adjustment Sliders */}
            <div className="space-y-3">
              <span className="kicker text-[11px] text-ink/60 block">
                Ajustements d'Image
              </span>

              {/* Brightness */}
              <div>
                <div className="flex justify-between text-xs text-ink/70 mb-1">
                  <span className="flex items-center gap-1">
                    <Sun className="w-3.5 h-3.5 text-vermillon" /> Luminosité
                  </span>
                  <span className="font-mono">{brightness}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full accent-vermillon cursor-pointer"
                />
              </div>

              {/* Contrast */}
              <div>
                <div className="flex justify-between text-xs text-ink/70 mb-1">
                  <span className="flex items-center gap-1">
                    <Contrast className="w-3.5 h-3.5 text-vermillon" /> Contraste
                  </span>
                  <span className="font-mono">{contrast}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className="w-full accent-vermillon cursor-pointer"
                />
              </div>

              {/* Saturation */}
              <div>
                <div className="flex justify-between text-xs text-ink/70 mb-1">
                  <span className="flex items-center gap-1">
                    <Palette className="w-3.5 h-3.5 text-vermillon" /> Saturation
                  </span>
                  <span className="font-mono">{saturation}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={saturation}
                  onChange={(e) => setSaturation(Number(e.target.value))}
                  className="w-full accent-vermillon cursor-pointer"
                />
              </div>
            </div>

            {/* Export Settings */}
            <div className="space-y-2 pt-2 border-t border-ink/10">
              <label className="kicker text-[11px] text-ink/60 block">
                Nom & Format de sortie :
              </label>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="w-full px-3 py-1.5 bg-cream border border-ink/15 rounded-lg text-xs text-ink"
              />
              <div className="flex gap-1">
                {(['jpeg', 'png', 'webp'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFormat(fmt)}
                    className={`flex-1 py-1 rounded text-xs font-bold uppercase ${
                      format === fmt
                        ? 'bg-ink text-cream'
                        : 'bg-cream text-ink/50 hover:text-ink'
                    }`}
                  >
                    {fmt === 'jpeg' ? 'JPG' : fmt}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 pt-3">
              <button
                type="button"
                onClick={handleReset}
                className="py-2 px-3 bg-ink/5 hover:bg-ink/10 text-ink/70 text-xs font-semibold rounded-lg"
              >
                Réinitialiser
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={loadingImg}
                className="flex-1 py-2 px-3 bg-vermillon hover:bg-vermillon/90 text-cream font-extrabold text-xs rounded-lg flex items-center justify-center gap-1.5 shadow-lg shadow-vermillon/20"
              >
                <Download className="w-4 h-4" />
                <span>Télécharger</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
