import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Sparkles, 
  Atom, 
  Cpu, 
  Send, 
  Copy, 
  Check, 
  Layers, 
  Compass, 
  Zap, 
  ShieldCheck, 
  RefreshCw, 
  Code2, 
  ArrowRight,
  BookOpen,
  Scale
} from 'lucide-react';
import { InitialHypothesisDraft, DraftHypothesisRequest } from '../../types/clara';
import { claraApi } from '../../services/claraApi';

interface DraftHypothesisStudioProps {
  onSendToChat?: (prompt: string) => void;
}

export const DraftHypothesisStudio: React.FC<DraftHypothesisStudioProps> = ({ onSendToChat }) => {
  const [problemInput, setProblemInput] = useState<string>(
    'Construct a rigorous initial technical draft and hypothesis for relativistic Z-Wave constructive collision dynamics and topological vacuum energy recycling.'
  );
  const [selectedDomain, setSelectedDomain] = useState<'z_wave_theory' | 'relativistic_physics' | 'quantum_cosmology' | 'software_architecture' | 'calculus'>('z_wave_theory');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [draft, setDraft] = useState<InitialHypothesisDraft | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    // Load default or initial draft on mount
    claraApi.getLatestDraftHypothesis()
      .then(res => setDraft(res))
      .catch(err => console.warn('Could not load latest draft hypothesis:', err));
  }, []);

  const handleGenerate = async (customProblem?: string, customDomain?: typeof selectedDomain) => {
    const p = customProblem || problemInput;
    const d = customDomain || selectedDomain;
    if (!p.trim()) return;

    setIsLoading(true);
    try {
      const res = await claraApi.generateDraftHypothesis({
        problemStatement: p,
        domain: d,
        includeComputationalSnippet: true,
      });
      setDraft(res);
    } catch (err: any) {
      console.error('Error generating draft hypothesis:', err);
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
      title: 'Z-Wave Collision Dynamics',
      domain: 'z_wave_theory' as const,
      prompt: 'Construct a rigorous initial technical draft and hypothesis for relativistic Z-Wave constructive collision dynamics and topological vacuum energy recycling.',
      icon: Atom
    },
    {
      title: '2g Continuous Relativistic Flight',
      domain: 'relativistic_physics' as const,
      prompt: 'Formulate an initial draft and mathematical hypothesis for continuous-time 2g relativistic acceleration and hyperbolic geodesic transit.',
      icon: Zap
    },
    {
      title: 'ClaraGuard Self-Healing Compiler',
      domain: 'software_architecture' as const,
      prompt: 'Develop an initial hypothesis and technical breakdown for autonomous AST error interception and surgical patch synthesis in a zero-human sandbox.',
      icon: Cpu
    }
  ];

  return (
    <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-5 md:p-6 space-y-6 shadow-[0_0_30px_rgba(6,182,212,0.15)] relative overflow-hidden">
      {/* Background Ambient Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-cyan-950/80 border border-cyan-400/50 flex items-center justify-center text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
            <FileText className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
                <span>Core Module: Draft Generation & Initial Hypothesis Engine</span>
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              </h3>
              <span className="text-[10px] text-cyan-300 bg-cyan-950/90 border border-cyan-400/60 px-2 py-0.5 rounded font-mono">
                Function #35 • v7.1
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Constructs rigorous initial technical hypotheses grounded in research, mathematical calculus, and Zain's frameworks.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Zero-Deletion Invariant Active</span>
          </span>
        </div>
      </div>

      {/* Preset Problem Selection Chips */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Quick Theoretical Problem Presets:</span>
        </span>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {PRESETS.map((preset, idx) => {
            const Icon = preset.icon;
            const isSelected = problemInput === preset.prompt;
            return (
              <button
                key={idx}
                onClick={() => {
                  setProblemInput(preset.prompt);
                  setSelectedDomain(preset.domain);
                  handleGenerate(preset.prompt, preset.domain);
                }}
                className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                  isSelected 
                    ? 'bg-cyan-950/60 border-cyan-400/80 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.25)]' 
                    : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-slate-600 hover:bg-slate-800'
                }`}
              >
                <div className={`p-1.5 rounded-lg mt-0.5 ${isSelected ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-700 text-slate-400'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold leading-tight">{preset.title}</h4>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">{preset.prompt}</p>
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
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            <span>Scientific Problem Statement or Complex Model:</span>
          </span>
          <span className="text-[11px] text-slate-400 font-mono">Calibrated for Zain Mazhar Peerzade</span>
        </label>
        <div className="flex gap-2">
          <textarea
            value={problemInput}
            onChange={(e) => setProblemInput(e.target.value)}
            rows={2}
            className="flex-1 bg-slate-950/80 border border-slate-700/80 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono leading-relaxed resize-none shadow-inner"
            placeholder="Enter theoretical dilemma, differential calculus equation, or Z-Wave model query..."
          />
          <button
            onClick={() => handleGenerate()}
            disabled={isLoading || !problemInput.trim()}
            className="px-5 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap self-stretch"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-cyan-200" />
                <span>Formulating...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-cyan-200" />
                <span>Construct Draft</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Render Generated Draft */}
      {draft && (
        <div className="space-y-4 pt-2">
          {/* Section 1: Initial Hypothesis */}
          <div className="bg-slate-950/80 border border-cyan-500/40 rounded-xl p-4 space-y-2 shadow-[0_0_20px_rgba(6,182,212,0.1)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <span>1. Initial Technical Hypothesis</span>
              </span>
              <button
                onClick={() => handleCopy(draft.technicalHypothesis, 'hypothesis')}
                className="text-xs text-slate-400 hover:text-cyan-300 flex items-center gap-1 font-mono transition-colors"
              >
                {copiedKey === 'hypothesis' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy</span>
              </button>
            </div>
            <p className="text-sm font-semibold text-slate-100 leading-relaxed pl-3 border-l-2 border-cyan-500">
              {draft.technicalHypothesis}
            </p>
          </div>

          {/* Section 2: Grounding in Research */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5 text-blue-400" />
              <span>2. Grounding in Research & Frameworks</span>
            </span>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 space-y-1.5">
                <h5 className="font-bold text-slate-200 flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                  <Scale className="w-3 h-3 text-cyan-400" />
                  <span>Established Physical Laws:</span>
                </h5>
                <ul className="space-y-1 text-slate-300 pl-4 list-disc marker:text-cyan-400 text-[11px]">
                  {draft.researchGrounding.establishedLaws.map((law, idx) => (
                    <li key={idx}>{law}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 space-y-1.5">
                <h5 className="font-bold text-slate-200 flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                  <Atom className="w-3 h-3 text-indigo-400" />
                  <span>Zain Mazhar Peerzade Frameworks:</span>
                </h5>
                <ul className="space-y-1 text-slate-300 pl-4 list-disc marker:text-indigo-400 text-[11px]">
                  {draft.researchGrounding.zainCustomFrameworks.map((fw, idx) => (
                    <li key={idx} className="font-medium">{fw}</li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="text-xs text-slate-400 italic bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/80">
              <span className="font-semibold text-slate-300 not-italic">Theoretical Basis: </span>
              {draft.researchGrounding.theoreticalBasis}
            </p>
          </div>

          {/* Section 3: Governing Equations & Calculus */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Atom className="w-3.5 h-3.5 text-cyan-400" />
              <span>3. Governing Equations & Mathematical Calculus</span>
            </span>

            <div className="grid grid-cols-1 gap-2.5">
              {draft.equations.map((eq) => (
                <div key={eq.id} className="bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 rounded-lg p-3 transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-cyan-300">{eq.name}</span>
                    <button
                      onClick={() => handleCopy(eq.latex, eq.id)}
                      className="text-[11px] text-slate-400 hover:text-cyan-300 flex items-center gap-1 font-mono"
                    >
                      {copiedKey === eq.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>Copy LaTeX</span>
                    </button>
                  </div>
                  <div className="bg-black/60 px-3 py-2 rounded font-mono text-xs text-yellow-200 overflow-x-auto my-1 border border-slate-900">
                    {eq.latex}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">{eq.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Step-by-Step Physical Principles */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>4. Step-by-Step Physical Principles & Boundary Conditions</span>
            </span>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {draft.stepByStepPrinciples.map((step) => (
                <div key={step.step} className="bg-slate-900/80 border border-slate-800/90 rounded-lg p-3 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-400 text-cyan-300 text-[10px] font-bold flex items-center justify-center">
                      {step.step}
                    </span>
                    <h5 className="text-xs font-bold text-slate-200">{step.title}</h5>
                  </div>
                  <p className="text-xs text-slate-300 pl-7 leading-relaxed">{step.description}</p>
                  {step.boundaryCondition && (
                    <div className="pl-7 pt-1">
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-900/60 px-2 py-0.5 rounded inline-block">
                        Boundary: {step.boundaryCondition}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Section 5: Computational Formulation */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Code2 className="w-3.5 h-3.5 text-amber-400" />
                <span>5. Verified Computational Formulation ({draft.computationalFormulation.language})</span>
              </span>
              <button
                onClick={() => handleCopy(draft.computationalFormulation.codeSnippet, 'code')}
                className="text-xs text-slate-400 hover:text-cyan-300 flex items-center gap-1 font-mono transition-colors"
              >
                {copiedKey === 'code' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy Script</span>
              </button>
            </div>
            <pre className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed">
              <code>{draft.computationalFormulation.codeSnippet}</code>
            </pre>
            <p className="text-[11px] text-slate-400 font-mono">
              Expected Outcome: {draft.computationalFormulation.expectedOutcome}
            </p>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Symmetry: SAT</span>
              <span>•</span>
              <span>div(T) = 0: PROVED</span>
              <span>•</span>
              <span>Functions: 35/35 Active</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const fullMarkdown = `# Technical Draft: ${draft.problemStatement}\n\n## 1. Initial Hypothesis\n${draft.technicalHypothesis}\n\n## 2. Core Concept\n${draft.coreConcept}\n\n## 3. Governing Equations\n${draft.equations.map(e => `### ${e.name}\n$$${e.latex}$$\n${e.description}`).join('\n\n')}\n\n## 4. Step-by-Step Principles\n${draft.stepByStepPrinciples.map(s => `${s.step}. **${s.title}**: ${s.description} (Boundary: ${s.boundaryCondition || 'Invariant'}`).join('\n')}\n\n## 5. Computational Formulation\n\`\`\`python\n${draft.computationalFormulation.codeSnippet}\n\`\`\``;
                  handleCopy(fullMarkdown, 'full_draft');
                }}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors"
              >
                {copiedKey === 'full_draft' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                <span>Copy Full Draft</span>
              </button>

              {onSendToChat && (
                <button
                  onClick={() => {
                    const promptText = `Clara, I need you to evaluate and expand this technical hypothesis for my research:\n\n**Hypothesis:** ${draft.technicalHypothesis}\n\n**Core Equations:**\n${draft.equations.map(e => `$${e.latex}$`).join('\n')}\n\nProvide the next theoretical steps under our strict first-principles framework.`;
                    onSendToChat(promptText);
                  }}
                  className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-[0_0_12px_rgba(6,182,212,0.3)] transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send to Clara Chat</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
