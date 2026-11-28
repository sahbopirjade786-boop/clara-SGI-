import React, { useState, useRef, useEffect } from 'react';
import { 
  Palette, 
  Image as ImageIcon, 
  Film, 
  Music, 
  Mic2, 
  Sparkles, 
  Play, 
  Download,
  Code,
  Sliders,
  Upload,
  RotateCcw
} from 'lucide-react';
import { claraApi } from '../../services/claraApi';
import { soundEngine } from '../../services/soundEffects';

export const StudioView: React.FC = () => {
  const [activeType, setActiveType] = useState<'image' | 'photo_editor' | 'video_storyboard' | 'music_beat' | 'lyric_rap' | 'logo'>('image');
  const [prompt, setPrompt] = useState('A sleek futuristic holographic AI orb glowing with violet neural pathways');
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '16:9' | '9:16' | '4:3' | '3:4'>('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  // Function #55B: Interactive Photo Editor & AI Restyle state
  const [editorImageSrc, setEditorImageSrc] = useState<string | null>(null);
  const [editorMimeType, setEditorMimeType] = useState<string>('image/png');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [sepia, setSepia] = useState(0);
  const [grayscale, setGrayscale] = useState(0);
  const [watermarkText, setWatermarkText] = useState('');
  const [editInstruction, setEditInstruction] = useState('Add dramatic golden hour sunset lighting and crisp studio sharpness');
  const [isRestyling, setIsRestyling] = useState(false);
  const [restyleStatus, setRestyleStatus] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (activeType !== 'photo_editor' || !editorImageSrc || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const maxDim = 960;
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) sepia(${sepia}%) grayscale(${grayscale}%)`;
      ctx.drawImage(img, 0, 0, w, h);
      ctx.filter = 'none';

      if (watermarkText.trim()) {
        const fontSize = Math.max(16, Math.round(w * 0.038));
        ctx.font = `700 ${fontSize}px sans-serif`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillText(watermarkText.trim(), w - 18, h - 14);
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.fillText(watermarkText.trim(), w - 20, h - 16);
      }
    };
    img.src = editorImageSrc;
  }, [activeType, editorImageSrc, brightness, contrast, saturation, sepia, grayscale, watermarkText]);

  const handleEditorFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditorMimeType(file.type || 'image/png');
    setRestyleStatus(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (dataUrl) setEditorImageSrc(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleResetFilters = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setSepia(0);
    setGrayscale(0);
    setWatermarkText('');
  };

  const handleDownloadEditedPng = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `Clara_Edited_${Date.now()}.png`;
    a.click();
  };

  const handleAiRestyle = async () => {
    if (!editorImageSrc || !editInstruction.trim()) return;
    setIsRestyling(true);
    setRestyleStatus(null);
    try {
      const sourceUrl = canvasRef.current ? canvasRef.current.toDataURL('image/png') : editorImageSrc;
      const base64 = sourceUrl.includes(',') ? sourceUrl.split(',')[1] : sourceUrl;
      const res = await claraApi.editPhotoImage({
        image: { base64, mimeType: canvasRef.current ? 'image/png' : editorMimeType },
        instruction: editInstruction,
        aspectRatio,
      });
      if (res.imageUrl) {
        setEditorImageSrc(res.imageUrl);
        handleResetFilters();
        setRestyleStatus(`Applied via ${res.model} (${res.mode})`);
      }
    } catch (err: any) {
      setRestyleStatus(`Error: ${err?.message || 'AI image edit failed'}`);
    } finally {
      setIsRestyling(false);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || activeType === 'photo_editor') return;
    setIsGenerating(true);
    setResult(null);

    try {
      const res = await claraApi.generateMedia(activeType, prompt, { aspectRatio });
      setResult(res);
    } catch (err: any) {
      setResult({ error: err.message || 'Media creation failed' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePlaySynthesizedBeat = () => {
    soundEngine.playSynthesizedBeat(120);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      
      {/* Overview Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border-2 border-pink-500/60 rounded-2xl p-5 shadow-[0_0_24px_rgba(236,72,153,0.3)]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-pink-950/90 border-2 border-pink-400/80 flex items-center justify-center text-pink-300 shadow-[0_0_15px_rgba(236,72,153,0.5)]">
            <Palette className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Master 6: ClaraStudio</span>
                <span className="w-2 h-2 rounded-full bg-pink-400 animate-ping" />
              </h2>
              <span className="text-xs text-pink-300 bg-pink-950/90 border border-pink-400/80 px-2 py-0.5 rounded font-mono shadow-[0_0_10px_rgba(236,72,153,0.4)]">
                Functions 51–65
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Multimodal creation studio: Gemini Image API, video storyboards, WebAudio beat synthesizer, lyrics & logos.
            </p>
          </div>
        </div>

        <button
          onClick={handlePlaySynthesizedBeat}
          className="px-3.5 py-1.5 bg-pink-950/80 border border-pink-400 text-pink-200 hover:bg-pink-900 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(236,72,153,0.35)]"
        >
          <Play className="w-3.5 h-3.5 text-pink-400 fill-pink-400" />
          <span>Test WebAudio Beat Synth</span>
        </button>
      </div>

      {/* Creation Mode Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto text-xs">
        {[
          { id: 'image', label: '🎨 Google Imagen 3 (Art & Images)', icon: ImageIcon },
          { id: 'photo_editor', label: '🖼️ Photo Editor & AI Restyle', icon: Sliders },
          { id: 'video_storyboard', label: 'Video Storyboard', icon: Film },
          { id: 'music_beat', label: 'Music & Beat Synthesizer', icon: Music },
          { id: 'lyric_rap', label: 'Lyric & Rap Verse', icon: Mic2 },
          { id: 'logo', label: 'Vector Brand Logo', icon: Code },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveType(tab.id as any);
                if (tab.id !== 'photo_editor') setResult(null);
                if (tab.id === 'image') setPrompt('A sleek futuristic holographic AI orb glowing with violet neural pathways');
                if (tab.id === 'video_storyboard') setPrompt('Cyberpunk city documentary: An autonomous drone navigating neon skyscraper canyons');
                if (tab.id === 'music_beat') setPrompt('128 BPM energetic synthwave track with punchy 808s and cosmic synth arpeggios');
                if (tab.id === 'lyric_rap') setPrompt('A fast-paced lyrical verse about artificial intelligence and space exploration');
                if (tab.id === 'logo') setPrompt('Minimalist geometric fox head for a cyber intelligence studio');
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold whitespace-nowrap transition-all ${
                activeType === tab.id
                  ? 'bg-slate-800 text-pink-300 border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Photo Editor & AI Image-to-Image Restyle (#55B) */}
      {activeType === 'photo_editor' && (
        <div className="bg-slate-900/90 border-2 border-pink-500/50 rounded-2xl p-5 space-y-5 shadow-[0_0_25px_rgba(236,72,153,0.22)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-pink-400" />
                <span>Interactive Photo Studio & AI Image-to-Image Editor</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Upload any photo or import a generated studio image for real-time canvas filters, watermark stamping, PNG export, or AI restyling.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {result?.imageUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setEditorImageSrc(result.imageUrl);
                    handleResetFilters();
                  }}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-pink-300 border border-pink-500/40 rounded-xl text-xs font-semibold"
                >
                  Load Generated Image
                </button>
              )}
              <label className="cursor-pointer px-3.5 py-1.5 bg-pink-600 hover:bg-pink-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-[0_0_12px_rgba(236,72,153,0.4)]">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photo</span>
                <input type="file" accept="image/*" onChange={handleEditorFileUpload} className="hidden" />
              </label>
            </div>
          </div>

          {!editorImageSrc ? (
            <div className="p-10 border-2 border-dashed border-pink-500/30 rounded-2xl text-center space-y-2">
              <ImageIcon className="w-8 h-8 text-pink-400/70 mx-auto" />
              <p className="text-xs text-slate-300 font-medium">Upload an image above to unlock live filters & AI Restyle</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-7 flex flex-col items-center space-y-3 bg-slate-950/80 border border-slate-800 rounded-2xl p-4">
                <canvas
                  ref={canvasRef}
                  className="max-w-full max-h-[420px] rounded-xl border border-pink-500/40 shadow-[0_0_20px_rgba(236,72,153,0.25)] object-contain"
                />
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Filters</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadEditedPng}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Edited PNG</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4 text-xs">
                <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-3">
                  <div className="font-semibold text-pink-300">Canvas Adjustments</div>
                  {[
                    { label: 'Brightness', val: brightness, set: setBrightness, min: 40, max: 180, unit: '%' },
                    { label: 'Contrast', val: contrast, set: setContrast, min: 40, max: 180, unit: '%' },
                    { label: 'Saturation', val: saturation, set: setSaturation, min: 0, max: 200, unit: '%' },
                    { label: 'Sepia', val: sepia, set: setSepia, min: 0, max: 100, unit: '%' },
                    { label: 'Grayscale', val: grayscale, set: setGrayscale, min: 0, max: 100, unit: '%' },
                  ].map((ctrl) => (
                    <div key={ctrl.label} className="space-y-1">
                      <div className="flex justify-between text-[11px] text-slate-300">
                        <span>{ctrl.label}</span>
                        <span className="font-mono text-pink-300">{ctrl.val}{ctrl.unit}</span>
                      </div>
                      <input
                        type="range"
                        min={ctrl.min}
                        max={ctrl.max}
                        value={ctrl.val}
                        onChange={(e) => ctrl.set(Number(e.target.value))}
                        className="w-full accent-pink-500"
                      />
                    </div>
                  ))}

                  <div className="space-y-1 pt-1">
                    <label className="text-[11px] text-slate-300 block">Watermark / Caption Overlay:</label>
                    <input
                      type="text"
                      value={watermarkText}
                      onChange={(e) => setWatermarkText(e.target.value)}
                      placeholder="e.g. Clara ZI Studio"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-pink-400"
                    />
                  </div>
                </div>

                <div className="p-4 bg-slate-950/70 border border-pink-500/40 rounded-2xl space-y-2.5">
                  <div className="font-semibold text-pink-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>AI Image-to-Image Restyle</span>
                  </div>
                  <textarea
                    rows={3}
                    value={editInstruction}
                    onChange={(e) => setEditInstruction(e.target.value)}
                    placeholder="Describe changes (e.g. Make background futuristic Tokyo neon rain, keep subject)"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-pink-400"
                  />
                  <button
                    type="button"
                    onClick={handleAiRestyle}
                    disabled={isRestyling || !editInstruction.trim()}
                    className="w-full py-2 bg-pink-600 hover:bg-pink-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(236,72,153,0.45)]"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isRestyling ? 'Restyling with Gemini...' : 'Apply AI Edit / Restyle'}</span>
                  </button>
                  {restyleStatus && (
                    <div className="text-[11px] font-mono text-pink-200 bg-pink-950/60 border border-pink-500/40 px-2.5 py-1.5 rounded-lg">
                      {restyleStatus}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Prompt Input Console */}
      {activeType !== 'photo_editor' && (
      <div className="bg-slate-900/90 border-2 border-pink-500/50 rounded-2xl p-5 space-y-4 shadow-[0_0_25px_rgba(236,72,153,0.22)]">
        {activeType === 'image' && (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-300 font-semibold">Aspect Ratio:</span>
            {(['1:1', '16:9', '9:16', '4:3', '3:4'] as const).map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => setAspectRatio(ratio)}
                className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-all ${
                  aspectRatio === ratio
                    ? 'bg-pink-600 border border-pink-300 text-white font-bold shadow-[0_0_12px_rgba(236,72,153,0.55)]'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>
        )}

        <div className="text-xs space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-slate-300 block font-semibold">Creative Prompt Description:</label>
            {activeType === 'image' && (
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] text-slate-400">Presets:</span>
                <button
                  type="button"
                  onClick={() => {
                    setPrompt('A breathtaking and realistic high-resolution photograph of a serene ocean sunset with golden volumetric horizon reflections');
                    setAspectRatio('16:9');
                  }}
                  className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-pink-300 text-[10px] transition-colors border border-pink-900"
                >
                  🌅 Ocean Sunset Horizon
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPrompt('A sleek futuristic holographic AI orb glowing with violet neural pathways');
                    setAspectRatio('1:1');
                  }}
                  className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-pink-300 text-[10px] transition-colors border border-pink-900"
                >
                  🔮 Neural AI Orb
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPrompt('Deep space astronomical nebula with luminous cosmic dust clouds and distant galaxies');
                    setAspectRatio('16:9');
                  }}
                  className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-pink-300 text-[10px] transition-colors border border-pink-900"
                >
                  🌌 Cosmic Nebula
                </button>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="flex-1 bg-slate-950 border border-pink-500/40 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-pink-400 focus:shadow-[0_0_14px_rgba(236,72,153,0.35)] text-sm"
              placeholder="Describe what you want Clara Studio to create..."
            />
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="px-5 py-2 bg-pink-600 hover:bg-pink-500 border border-pink-300 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all disabled:opacity-50 shadow-[0_0_18px_rgba(236,72,153,0.55)]"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isGenerating ? 'Synthesizing...' : 'Generate Studio Media'}</span>
            </button>
          </div>
        </div>

        {/* Results Area */}
        {result && (
          <div className="mt-4 pt-4 border-t border-slate-800">
            {result.error ? (
              <div className="p-3 bg-rose-950/70 border-2 border-rose-500 text-rose-200 rounded-xl text-xs shadow-[0_0_16px_rgba(244,63,94,0.4)]">
                {result.error}
              </div>
            ) : (
              <div className="space-y-4">
                {/* Image Output */}
                {result.type === 'image' && result.imageUrl && (
                  <div className="flex flex-col items-center">
                    <img
                      src={result.imageUrl}
                      alt={prompt}
                      className="rounded-2xl max-w-lg w-full object-cover border-2 border-pink-400/80 shadow-[0_0_28px_rgba(236,72,153,0.45)]"
                    />
                    {result.caption && (
                      <p className="mt-2 text-xs text-slate-300">{result.caption}</p>
                    )}
                  </div>
                )}

                {/* Vector Graphic / Logo Output */}
                {(result.type === 'vector_image' || result.type === 'logo') && (
                  <div className="flex flex-col items-center space-y-3">
                    <div 
                      className="rounded-2xl p-4 bg-slate-950 border-2 border-pink-400/70 max-w-lg w-full flex justify-center items-center shadow-[0_0_22px_rgba(236,72,153,0.35)]"
                      dangerouslySetInnerHTML={{ __html: result.svgCode }}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          const blob = new Blob([result.svgCode], { type: 'image/svg+xml' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = 'Clara_Studio_Vector.svg';
                          a.click();
                        }}
                        className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-pink-300 border border-pink-500/50 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-[0_0_12px_rgba(236,72,153,0.3)]"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download SVG</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Text / Storyboard / Lyric Output */}
                {(result.type === 'video_storyboard' || result.type === 'music_beat' || result.type === 'lyric_rap') && (
                  <div className="p-5 bg-slate-950/90 border-2 border-pink-500/60 rounded-xl text-xs text-slate-200 whitespace-pre-wrap leading-relaxed font-mono shadow-[0_0_22px_rgba(236,72,153,0.3)]">
                    {result.content}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      )}

    </div>
  );
};
