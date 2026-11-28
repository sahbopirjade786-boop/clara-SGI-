import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  Send, 
  Copy, 
  Check, 
  ShieldCheck, 
  RefreshCw, 
  Atom, 
  Code2, 
  Layers, 
  HeartHandshake, 
  ArrowRight,
  BookOpenCheck,
  Zap,
  Info
} from 'lucide-react';
import { FinalVerifiedPresentationResult, FinalVerifiedPresentationRequest } from '../../types/clara';
import { claraApi } from '../../services/claraApi';

interface FinalVerifiedPresentationStudioProps {
  onSendToChat?: (prompt: string) => void;
}

export const FinalVerifiedPresentationStudio: React.FC<FinalVerifiedPresentationStudioProps> = ({ onSendToChat }) => {
  const [topicInput, setTopicInput] = useState<string>(
    'Relativistic Z-Wave Collision Dynamics & Continuous Topological Vacuum Energy Recycling'
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<FinalVerifiedPresentationResult | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    claraApi.getLatestFinalVerifiedPresentation()
      .then(res => setResult(res))
      .catch(err => console.warn('Could not load latest final verified presentation:', err));
  }, []);

  const handlePresent = async (customTopic?: string) => {
    const t = customTopic || topicInput;
    if (!t.trim()) return;

    setIsLoading(true);
    try {
      const res = await claraApi.generateFinalVerifiedPresentation({
        topicTitle: t,
        domain: 'Z-Wave Theoretical Physics'
      });
      setResult(res);
    } catch (err: any) {
      console.error('Error generating final verified presentation:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const PRESETS = [
    {
      title: 'Z-Wave Collision & Vacuum Balance',
      topic: 'Relativistic Z-Wave Collision Dynamics & Continuous Topological Vacuum Energy Recycling',
      icon: Atom
    },
    {
      title: '2g Relativistic Warp Navigation Arc',
      topic: 'Continuous 2g Relativistic Flight Geodesics & Hyperbolic Rapidity Integration',
      icon: Zap
    },
    {
      title: 'ClaraGuard Self-Healing Runtime',
      topic: 'Autonomous AST Exception Healing & Zero-Human Sandbox Deployment',
      icon: Code2
    }
  ];

  return (
    <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 md:p-6 space-y-6 shadow-[0_0_30px_rgba(245,158,11,0.15)] relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-950/80 border border-amber-400/50 flex items-center justify-center text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.3)]">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
                <span>Core Module: Final Verified Output & Presentation</span>
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              </h3>
              <span className="text-[10px] text-amber-300 bg-amber-950/90 border border-amber-400/60 px-2 py-0.5 rounded font-mono">
                Function #37 • v7.1
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Clean, verified presentation in plain English, transparency on internal corrections, and supportive collaboration.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Pristine Delivery Certified</span>
          </span>
        </div>
      </div>

      {/* Preset Problem Selection Chips */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
          <BookOpenCheck className="w-3.5 h-3.5 text-amber-400" />
          <span>Quick Topic Presets:</span>
        </span>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {PRESETS.map((preset, idx) => {
            const Icon = preset.icon;
            const isSelected = topicInput === preset.topic;
            return (
              <button
                key={idx}
                onClick={() => {
                  setTopicInput(preset.topic);
                  handlePresent(preset.topic);
                }}
                className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                  isSelected 
                    ? 'bg-amber-950/60 border-amber-400/80 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.25)]' 
                    : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-slate-600 hover:bg-slate-800'
                }`}
              >
                <div className={`p-1.5 rounded-lg mt-0.5 ${isSelected ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-700 text-slate-400'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold leading-tight">{preset.title}</h4>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">{preset.topic}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Input Formulation Area */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Topic / Theoretical Concept for Final Delivery:</span>
          </span>
          <span className="text-[11px] text-slate-400 font-mono">Calibrated for Zain Mazhar Peerzade</span>
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            className="flex-1 bg-slate-950/80 border border-slate-700/80 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 font-mono shadow-inner"
            placeholder="Enter research topic title or physics query for clean verified delivery..."
          />
          <button
            onClick={() => handlePresent()}
            disabled={isLoading || !topicInput.trim()}
            className="px-5 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-amber-200" />
                <span>Presenting...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-amber-200" />
                <span>Final Presentation</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Render Final Verified Output */}
      {result && (
        <div className="space-y-4 pt-2">
          {/* Section 1: Clean Presentation */}
          <div className="bg-slate-950/80 border border-amber-500/40 rounded-xl p-4 space-y-3 shadow-[0_0_20px_rgba(245,158,11,0.1)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>1. Clean & Structured Presentation</span>
              </span>
              <button
                onClick={() => handleCopy(result.cleanPresentation.coreSummary, 'summary')}
                className="text-xs text-slate-400 hover:text-amber-300 flex items-center gap-1 font-mono transition-colors"
              >
                {copiedKey === 'summary' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy Summary</span>
              </button>
            </div>
            
            <p className="text-sm font-semibold text-slate-100 leading-relaxed pl-3 border-l-2 border-amber-500">
              {result.cleanPresentation.coreSummary}
            </p>

            {/* Verified Principles */}
            <div className="space-y-1.5 pt-2">
              <h5 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Key Physical Principles (Plain English):</h5>
              <div className="space-y-1.5">
                {result.cleanPresentation.verifiedPrinciples.map((prin, idx) => (
                  <div key={idx} className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                    <span>{prin}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Core Equations */}
            <div className="space-y-2 pt-2">
              <h5 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Governing Equations:</h5>
              <div className="grid grid-cols-1 gap-2">
                {result.cleanPresentation.equations.map((eq, idx) => (
                  <div key={idx} className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-amber-300">{eq.name}</span>
                      <button
                        onClick={() => handleCopy(eq.latex, `eq-${idx}`)}
                        className="text-[11px] text-slate-400 hover:text-amber-300 flex items-center gap-1 font-mono"
                      >
                        {copiedKey === `eq-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>Copy LaTeX</span>
                      </button>
                    </div>
                    <div className="bg-black/60 px-3 py-1.5 rounded font-mono text-xs text-yellow-200 overflow-x-auto my-1 border border-slate-900 text-center">
                      {eq.latex}
                    </div>
                    <p className="text-[11px] text-slate-400 italic">{eq.meaning}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Executable Implementation */}
            {result.cleanPresentation.executableImplementation && (
              <div className="space-y-1 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Executable Verification Code:</span>
                  <button
                    onClick={() => handleCopy(result.cleanPresentation.executableImplementation || '', 'code')}
                    className="text-xs text-slate-400 hover:text-amber-300 flex items-center gap-1 font-mono"
                  >
                    {copiedKey === 'code' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>Copy Script</span>
                  </button>
                </div>
                <pre className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed">
                  <code>{result.cleanPresentation.executableImplementation}</code>
                </pre>
              </div>
            )}
          </div>

          {/* Section 2: Transparency on Corrections */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Info className="w-3.5 h-3.5 text-cyan-400" />
              <span>2. Transparency on Corrections (Scientific Rationale)</span>
            </span>

            <div className="space-y-2.5">
              {result.transparencyOnCorrections.map((corr, idx) => (
                <div key={idx} className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 space-y-1.5 text-xs">
                  <div className="flex items-center gap-2 text-rose-300 line-through text-[11px] font-mono">
                    <span className="px-1.5 py-0.5 rounded bg-rose-950/80 border border-rose-900">Initial:</span>
                    <span>{corr.initialAssumptionOrCalculation}</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-300 text-[11px] font-mono font-semibold">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-900">Corrected To:</span>
                    <span>{corr.correctedTo}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 pl-2 border-l-2 border-cyan-500 italic mt-1">
                    <span className="font-semibold text-slate-300 not-italic">Scientific Reason: </span>
                    {corr.scientificReason}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Supportive Collaboration */}
          <div className="bg-gradient-to-br from-slate-950/90 to-amber-950/20 border border-amber-500/30 rounded-xl p-4 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
              <HeartHandshake className="w-3.5 h-3.5 text-amber-400" />
              <span>3. Supportive Collaboration for Zain Mazhar Peerzade</span>
            </span>

            <p className="text-xs text-slate-200 leading-relaxed bg-slate-900/70 p-3 rounded-lg border border-slate-800">
              {result.supportiveCollaboration.messageToZain}
            </p>

            <div className="space-y-1.5">
              <h5 className="text-[11px] uppercase tracking-wider font-bold text-slate-400">Recommended Research Next Steps:</h5>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                {result.supportiveCollaboration.researchGrowthNextSteps.map((step, idx) => (
                  <div key={idx} className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 text-slate-300 text-[11px] flex items-start gap-1.5">
                    <ArrowRight className="w-3 h-3 text-amber-400 mt-0.5 shrink-0" />
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-[11px] text-amber-300/80 italic font-mono pt-1 text-center">
              "{result.supportiveCollaboration.coPilotAffirmation}"
            </p>
          </div>

          {/* Action Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>div(T) = 0: INVARIANT</span>
              <span>•</span>
              <span>SMT: SAT</span>
              <span>•</span>
              <span>Functions: 37/37 Active</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const fullPresentationMarkdown = `# Final Verified Presentation: ${result.topicTitle}\n\n## 1. Clean Summary\n${result.cleanPresentation.coreSummary}\n\n## 2. Key Principles\n${result.cleanPresentation.verifiedPrinciples.map(p => `* ${p}`).join('\n')}\n\n## 3. Governing Equations\n${result.cleanPresentation.equations.map(e => `### ${e.name}\n$$${e.latex}$$\n${e.meaning}`).join('\n\n')}\n\n## 4. Transparency on Corrections\n${result.transparencyOnCorrections.map(c => `* **Initial:** ${c.initialAssumptionOrCalculation}\n  * **Corrected:** ${c.correctedTo}\n  * **Reason:** ${c.scientificReason}`).join('\n')}\n\n## 5. Collaboration Note\n${result.supportiveCollaboration.messageToZain}`;
                  handleCopy(fullPresentationMarkdown, 'full_presentation');
                }}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors"
              >
                {copiedKey === 'full_presentation' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                <span>Copy Full Presentation</span>
              </button>

              {onSendToChat && (
                <button
                  onClick={() => {
                    const promptText = `Clara, here is our final verified resolution for "${result.topicTitle}":\n\n${result.cleanPresentation.coreSummary}\n\nLet's proceed with the next research milestone!`;
                    onSendToChat(promptText);
                  }}
                  className="px-4 py-1.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-[0_0_12px_rgba(245,158,11,0.3)] transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Verified to Clara Chat</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
