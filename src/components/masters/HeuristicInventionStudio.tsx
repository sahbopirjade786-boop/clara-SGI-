import React, { useState } from 'react';
import { 
  Scale, 
  Sparkles, 
  PauseCircle, 
  ShieldCheck, 
  Award, 
  Send, 
  Check, 
  Copy, 
  ArrowRight, 
  Table, 
  Brain, 
  Calculator,
  Terminal,
  Zap,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { claraApi } from '../../services/claraApi';
import { HeuristicInventionResult } from '../../types/clara';

interface HeuristicInventionStudioProps {
  onSendToChat: (prompt: string) => void;
}

export const HeuristicInventionStudio: React.FC<HeuristicInventionStudioProps> = ({ onSendToChat }) => {
  const [query, setQuery] = useState(
    'Topological Wave Packet Collision Paradox: In high-energy Z-Wave intersections, radiant entropy appears to degrade local ground-state coherence. Formulate a first-principles heuristic matrix to resolve whether topological vacuum energy can be non-destructively recycled without violating macroscopic second law bounds.'
  );
  const [isInventing, setIsInventing] = useState(false);
  const [result, setResult] = useState<HeuristicInventionResult | null>(null);
  const [copiedProof, setCopiedProof] = useState(false);
  const [copiedMatrix, setCopiedMatrix] = useState(false);

  const presets = [
    {
      label: '🌌 Z-Wave Collision & Entropy Inversion',
      text: 'Topological Wave Packet Collision Paradox: In high-energy Z-Wave intersections, radiant entropy appears to degrade local ground-state coherence. Formulate a first-principles heuristic matrix to resolve whether topological vacuum energy can be non-destructively recycled without violating macroscopic second law bounds.'
    },
    {
      label: '🚀 Relativistic Acceleration vs Horizon Simultaneity',
      text: 'Relativistic Horizon Paradox: If an autonomous probe accelerates at proper 2g for 48 hours approaching asymptotic velocity c, how do we reconcile coordinate simultaneity planes with causal boundary preservation across distant observers?'
    },
    {
      label: '⚖️ Velocity vs Zero-Leakage Privacy Trade-off',
      text: 'Multi-Objective Engineering Dilemma: Balance sub-second full-duplex inference latency against deep-AST continuous neuro-symbolic verification and zero-leakage air-gap firewalls.'
    },
    {
      label: '🔄 Asymmetric Resource Game Dilemma',
      text: 'Zero-Sum Resource Contradiction: Allocate limited onboard antimatter reserves between magnetic containment stability, life-support margin, and high-frequency communication relays during a deep-space anomaly.'
    }
  ];

  const handleInvent = async (overrideQuery?: string) => {
    const q = overrideQuery || query;
    if (!q.trim()) return;

    setIsInventing(true);
    try {
      const res = await claraApi.inventHeuristic({ query: q });
      if (res) {
        setResult(res);
      }
    } catch (e: any) {
      console.error('Heuristic invention failed:', e);
    } finally {
      setIsInventing(false);
    }
  };

  const handleCopyProof = () => {
    if (!result) return;
    navigator.clipboard.writeText(
      `${result.inventedFramework.frameworkName}\n\nPareto Proof:\n${result.comparativeMatrix.paretoOptimalityProof}\n\nResolution:\n${result.firstPrinciplesResolution}`
    );
    setCopiedProof(true);
    setTimeout(() => setCopiedProof(false), 2000);
  };

  const handleCopyMatrix = () => {
    if (!result) return;
    const text = result.comparativeMatrix.candidates
      .map(c => `${c.name}: Score ${c.weightedTotalScore}/100 (${c.comparativePointsAwarded} pts)`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopiedMatrix(true);
    setTimeout(() => setCopiedMatrix(false), 2000);
  };

  return (
    <div className="bg-slate-900/90 border-2 border-amber-500/60 rounded-2xl p-5 md:p-6 space-y-5 shadow-[0_0_28px_rgba(245,158,11,0.22)]">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-500/30 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-950/90 border border-amber-400/80 flex items-center justify-center text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.4)]">
            <Scale className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Clara ZI v7.1: Autonomous First-Principles Heuristic Invention Engine
              </h3>
              <span className="px-2 py-0.5 text-[10px] rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono font-semibold">
                SELF-INVENTING LOGIC
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              When standard templates fail on paradoxical or ambiguous queries, Clara ZI pauses execution at that exact step, spawning an Invention Sandbox to build custom multi-dimensional comparative scoring matrices on the fly.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] shrink-0">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-950/80 border border-amber-500/60 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.3)]">
            <PauseCircle className="w-3.5 h-3.5" />
            <span>Pause-At-Anomaly Ready</span>
          </span>
        </div>
      </div>

      {/* Preset Buttons */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs overflow-x-auto pb-1 scrollbar-none">
          <span className="text-amber-400 font-semibold shrink-0">Paradox & Dilemma Presets:</span>
          {presets.map((preset) => (
            <button
              key={preset.label}
              onClick={() => {
                setQuery(preset.text);
                handleInvent(preset.text);
              }}
              className="shrink-0 px-2.5 py-1 rounded-lg bg-amber-950/80 hover:bg-amber-900 text-amber-200 border border-amber-700/60 text-[11px] font-medium transition-all shadow-[0_0_8px_rgba(245,158,11,0.2)]"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="flex flex-col sm:flex-row gap-2">
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            rows={2}
            placeholder="Describe an extreme paradox, conflicting trade-off, or multi-objective dilemma..."
            className="flex-1 bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none transition-all resize-none font-mono"
          />
          <button
            onClick={() => handleInvent()}
            disabled={isInventing || !query.trim()}
            className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(245,158,11,0.4)] border border-amber-400/50 transition-all disabled:opacity-50 shrink-0"
          >
            <Sparkles className={`w-4 h-4 ${isInventing ? 'animate-spin' : ''}`} />
            <span>{isInventing ? 'Spawning Sandbox...' : 'Invent Heuristic Matrix'}</span>
          </button>
        </div>
      </div>

      {/* Results View */}
      {result && (
        <div className="space-y-4 pt-2 border-t border-slate-800">
          
          {/* 1. Execution Pause Checkpoint Banner */}
          <div className="p-3.5 bg-amber-950/60 border border-amber-500/50 rounded-xl space-y-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono text-amber-300 font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                EXECUTION PAUSED AT ANOMALY STEP — INVENTION SANDBOX SPAWNED
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-900/80 text-amber-200 border border-amber-600/50">
                STATUS: {result.sandboxStatus}
              </span>
            </div>
            <p className="text-[11px] text-amber-200/90 font-mono">
              {result.pausedExecutionStep}
            </p>
          </div>

          {/* 2. Self-Invented Analytical Framework Card */}
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-sm flex items-center gap-2">
                <Brain className="w-4 h-4 text-purple-400" />
                Custom Invented Framework: {result.inventedFramework.frameworkName}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-950 text-purple-300 border border-purple-500/40">
                Axiomatic Invariant Mode
              </span>
            </div>

            <p className="text-slate-300 leading-relaxed text-xs">
              <span className="text-slate-400 font-semibold">Core Hypothesis: </span>
              {result.inventedFramework.coreHypothesis}
            </p>

            <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800 font-mono text-[11px] text-amber-300 overflow-x-auto">
              {result.inventedFramework.mathematicalFormulation}
            </div>

            <div className="space-y-1 pt-1">
              <span className="text-slate-400 font-semibold text-[11px]">First-Principles Axiomatic Foundations:</span>
              <ul className="space-y-1 text-[11px] text-slate-300 pl-2">
                {result.inventedFramework.axiomaticFoundations.map((ax, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-amber-400 shrink-0 font-mono">•</span>
                    <span>{ax}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 3. Multi-Dimensional Comparative Scoring Matrix */}
          <div className="p-4 bg-slate-950 border border-cyan-500/40 rounded-xl space-y-3 text-xs shadow-[0_0_15px_rgba(6,182,212,0.15)]">
            <div className="flex items-center justify-between">
              <span className="font-bold text-cyan-300 text-sm flex items-center gap-2">
                <Table className="w-4 h-4 text-cyan-400" />
                Multi-Dimensional Comparative Scoring Matrix (Point Allocation)
              </span>
              <button
                onClick={handleCopyMatrix}
                className="text-slate-400 hover:text-white flex items-center gap-1 font-mono text-[11px]"
              >
                {copiedMatrix ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedMatrix ? 'Copied' : 'Copy Matrix'}</span>
              </button>
            </div>

            {/* Matrix Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-[11px] border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono">
                    <th className="text-left py-2 px-2.5">Candidate Option</th>
                    {result.comparativeMatrix.dimensions.map((dim) => (
                      <th key={dim.id} className="text-center py-2 px-2">
                        {dim.name.split('&')[0]} ({Math.round(dim.weight * 100)}%)
                      </th>
                    ))}
                    <th className="text-center py-2 px-2 text-cyan-300 font-bold">Weighted Score</th>
                    <th className="text-right py-2 px-2.5 text-amber-300 font-bold">Comparative Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {result.comparativeMatrix.candidates.map((cand) => {
                    const isWinner = cand.id === result.comparativeMatrix.winningCandidateId;
                    return (
                      <tr 
                        key={cand.id} 
                        className={`transition-colors ${
                          isWinner ? 'bg-cyan-950/40 font-semibold text-white' : 'text-slate-300 hover:bg-slate-900/50'
                        }`}
                      >
                        <td className="py-2.5 px-2.5">
                          <div className="flex items-center gap-1.5">
                            {isWinner && <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                            <span className={isWinner ? 'text-cyan-300 font-bold' : ''}>{cand.name}</span>
                          </div>
                        </td>
                        {result.comparativeMatrix.dimensions.map((dim) => (
                          <td key={dim.id} className="text-center py-2.5 px-2 font-mono">
                            {cand.dimensionScores[dim.id] ?? 50}/100
                          </td>
                        ))}
                        <td className="text-center py-2.5 px-2 font-mono font-bold text-cyan-300">
                          {cand.weightedTotalScore}
                        </td>
                        <td className="text-right py-2.5 px-2.5 font-mono font-bold text-amber-300">
                          {cand.comparativePointsAwarded} pts
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Winner Banner & Pareto Proof */}
            <div className="p-3 bg-cyan-950/80 border border-cyan-500/50 rounded-lg space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-cyan-200 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-400" />
                  Pareto-Dominant Winner: {result.comparativeMatrix.winningCandidateName}
                </span>
                <span className="font-mono text-emerald-300 text-[11px] font-bold">
                  +{result.comparativeMatrix.marginOfVictory} pts victory margin
                </span>
              </div>
              <p className="text-[11px] text-slate-300 font-mono leading-relaxed">
                {result.comparativeMatrix.paretoOptimalityProof}
              </p>
            </div>
          </div>

          {/* 4. First-Principles Resolution & Sovereign-Sentinel Verification Seal */}
          <div className="p-4 bg-slate-950 border border-emerald-500/40 rounded-xl space-y-3 text-xs shadow-[0_0_15px_rgba(16,185,129,0.15)]">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-300 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Natively Synthesized First-Principles Resolution
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyProof}
                  className="text-slate-400 hover:text-white flex items-center gap-1 font-mono text-[11px]"
                >
                  {copiedProof ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedProof ? 'Copied' : 'Copy Proof'}</span>
                </button>
                <button
                  onClick={() => onSendToChat(`Clara ZI Heuristic Resolution for query: "${result.query}"\n\nFramework: ${result.inventedFramework.frameworkName}\nWinner: ${result.comparativeMatrix.winningCandidateName}\n\nResolution:\n${result.firstPrinciplesResolution}`)}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] flex items-center gap-1 transition-all"
                >
                  <Send className="w-3 h-3" />
                  <span>Send to Chat</span>
                </button>
              </div>
            </div>

            <p className="text-slate-200 text-xs leading-relaxed whitespace-pre-wrap">
              {result.firstPrinciplesResolution}
            </p>

            <div className="p-2.5 rounded-lg bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-between text-[11px] font-mono text-emerald-300">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Governor Status: {result.governorVerification.astCheck}
              </span>
              <span className="text-[10px] text-slate-400">
                {result.governorVerification.verificationHash}
              </span>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
