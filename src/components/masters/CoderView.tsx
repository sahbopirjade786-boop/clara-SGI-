import React, { useState } from 'react';
import { 
  Code2, 
  Terminal, 
  Bug, 
  Database, 
  Binary, 
  Sparkles, 
  Copy, 
  Check, 
  Play,
  Brain,
  Cpu
} from 'lucide-react';
import { claraApi } from '../../services/claraApi';

export const CoderView: React.FC = () => {
  const [action, setAction] = useState<'generate' | 'debug' | 'sql' | 'regex' | 'aiml' | 'selfheal' | 'sandbox'>('selfheal');
  const [language, setLanguage] = useState('Python');
  const [instruction, setInstruction] = useState('Analyze this Python script deeply, fix any syntax or logical flaws, and explain the step-by-step fix for mobile');
  const [inputCode, setInputCode] = useState(`def calculate_particle_momentum(energy, rest_mass, velocity_c):
    # Relativistic momentum calculation with potential division by zero
    lorentz_factor = 1 / (1 - (velocity_c ** 2)) ** 0.5
    momentum = rest_mass * velocity_c * lorentz_factor
    return momentum, energy / momentum  # Edge case: velocity_c approaching 0 or >= 1`);
  const [regexTestStr, setRegexTestStr] = useState('user.name@enterprise-cloud.io');

  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRunningSandbox, setIsRunningSandbox] = useState(false);
  const [sandboxResult, setSandboxResult] = useState<{
    success: boolean;
    stdout: string;
    stderr: string;
    exitCode: number;
    durationMs: number;
    blockedReason?: string;
    runtime?: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleRunCoder = async () => {
    if (action === 'sandbox') {
      await handleRunPythonSandbox();
      return;
    }
    setIsLoading(true);
    setOutput('');
    try {
      const res = await claraApi.runCoder(
        action === 'aiml' ? 'generate' : action,
        instruction,
        language,
        (action === 'debug' || action === 'selfheal') ? inputCode : undefined
      );
      setOutput(res.result || '');
    } catch (e: any) {
      setOutput(`Error: ${e.message || 'Coder task failed'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunPythonSandbox = async () => {
    setIsRunningSandbox(true);
    setSandboxResult(null);
    try {
      const res = await claraApi.runPythonSandbox(inputCode);
      setSandboxResult(res);
    } catch (e: any) {
      setSandboxResult({
        success: false,
        stdout: '',
        stderr: e.message || 'Python Sandbox execution failed',
        exitCode: 1,
        durationMs: 0,
      });
    } finally {
      setIsRunningSandbox(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      
      {/* Overview Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border-2 border-emerald-500/60 rounded-2xl p-5 shadow-[0_0_24px_rgba(16,185,129,0.3)]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-950/90 border-2 border-emerald-400/80 flex items-center justify-center text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.5)]">
            <Code2 className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Master 7: ClaraCoder</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              </h2>
              <span className="text-xs text-emerald-300 bg-emerald-950/90 border border-emerald-400/80 px-2 py-0.5 rounded font-mono shadow-[0_0_10px_rgba(16,185,129,0.4)]">
                Functions 66–85
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Multi-language code generator, AST debugger, regex synthesizer, SQL builder & vulnerability scanner.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-slate-400">Compiler:</span>
          <span className="text-emerald-300 bg-emerald-950/80 border border-emerald-400/80 px-2.5 py-1 rounded shadow-[0_0_12px_rgba(16,185,129,0.35)]">
            ⚡ AST Diagnostic: Active
          </span>
        </div>
      </div>

      {/* Action Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs overflow-x-auto">
        {[
          { id: 'selfheal', label: '⚡ Self-Healing Code & Physics (Mobile)', icon: Sparkles },
          { id: 'sandbox', label: '🐍 Live Python Sandbox', icon: Cpu },
          { id: 'generate', label: 'Code Generation', icon: Terminal },
          { id: 'aiml', label: '🧠 AI/ML & Python Hub', icon: Brain },
          { id: 'debug', label: 'AST Debugger & Linter', icon: Bug },
          { id: 'sql', label: 'SQL Query Builder', icon: Database },
          { id: 'regex', label: 'Regex Synthesizer', icon: Binary },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setAction(tab.id as any);
                setOutput('');
                setSandboxResult(null);
                if (tab.id === 'selfheal') {
                  setLanguage('Python');
                  setInstruction('Deeply analyze this Python script, identify the relativistic singularity and zero-division edge case, and explain the step-by-step fix for mobile');
                  setInputCode(`def calculate_particle_momentum(energy, rest_mass, velocity_c):
    # Relativistic momentum calculation with potential division by zero
    lorentz_factor = 1 / (1 - (velocity_c ** 2)) ** 0.5
    momentum = rest_mass * velocity_c * lorentz_factor
    return momentum, energy / momentum  # Edge case: velocity_c approaching 0 or >= 1`);
                }
                if (tab.id === 'sandbox') {
                  setLanguage('Python');
                  setInstruction('Isolated AST-guarded Python 3 execution (math, statistics, json, datetime, itertools, collections)');
                  setInputCode(`import math, statistics, json

velocities = [0.1, 0.45, 0.72, 0.88]
lorentz = [round(1 / math.sqrt(1 - v**2), 5) for v in velocities]

summary = {
    "mean_gamma": round(statistics.mean(lorentz), 5),
    "max_gamma": max(lorentz),
    "gammas": lorentz,
}
print("Clara Python Sandbox Verification:")
print(json.dumps(summary, indent=2))`);
                }
                if (tab.id === 'generate') setInstruction('Implement a thread-safe rate limiter using Token Bucket algorithm with exponential burst capacity');
                if (tab.id === 'aiml') {
                  setLanguage('Python');
                  setInstruction('Implement a PyTorch Multi-Head Attention module with Scaled Dot-Product Attention, causal masking, and SwiGLU FFN');
                }
                if (tab.id === 'debug') setInstruction('Identify the closure scope bug, asynchronous array return issue, and optimize algorithmic complexity');
                if (tab.id === 'sql') setInstruction('Construct an optimized PostgreSQL query with CTE and window functions to compute 7-day rolling revenue per customer tier');
                if (tab.id === 'regex') setInstruction('Match valid international phone numbers with optional country code (+91, +1), hyphens, and whitespace');
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold whitespace-nowrap transition-all ${
                action === tab.id
                  ? 'bg-emerald-950/80 text-emerald-200 border-2 border-emerald-400 shadow-[0_0_14px_rgba(16,185,129,0.45)]'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Language & Parameter Selectors */}
      {action === 'generate' && (
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">Target Language:</span>
          {['TypeScript', 'Python', 'Go', 'Rust', 'SQL', 'C++'].map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                language === lang
                  ? 'bg-emerald-950 border border-emerald-700 text-emerald-300'
                  : 'bg-slate-900 border border-slate-800 text-slate-400'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      )}

      {/* AI/ML Specific Presets */}
      {action === 'aiml' && (
        <div className="flex items-center gap-2 text-xs overflow-x-auto pb-1 scrollbar-none">
          <span className="text-slate-400 shrink-0 font-medium">Quick Architectures:</span>
          {[
            { label: 'PyTorch Backprop & ReLU', prompt: 'Implement a complete PyTorch deep neural network with custom Linear layers, weights, biases, ReLU, Cross-Entropy loss, and an explicit backward() training loop.' },
            { label: 'LoRA & QLoRA Config', prompt: 'Generate an end-to-end QLoRA script with 4-bit NormalFloat NF4, double quantization, BitsAndBytesConfig, LoraConfig (r=16, alpha=32), and SFTTrainer.' },
            { label: 'Transformer Attention & RoPE', prompt: 'Write a vectorized PyTorch Multi-Head Self-Attention module using Scaled Dot-Product Attention, causal masking, Rotary Position Embeddings (RoPE), and SwiGLU FFN.' },
            { label: 'NumPy Broadcasting & SVD', prompt: 'Write an optimized NumPy pipeline with zero-copy broadcasting, stride manipulation, matrix multiplication, and SVD singular value decomposition.' },
            { label: 'Pandas Memory Downcasting', prompt: 'Write a high-performance Pandas data processing pipeline with memory downcasting, chunking, categorical encoding, and vectorized aggregations.' },
            { label: 'DPO Loss Function', prompt: 'Implement the Direct Preference Optimization (DPO) loss function in PyTorch using log-ratio probabilities for chosen and rejected response pairs.' },
          ].map((preset) => (
            <button
              key={preset.label}
              onClick={() => {
                setLanguage('Python');
                setInstruction(preset.prompt);
              }}
              className="shrink-0 px-2.5 py-1 rounded-lg bg-indigo-950/70 hover:bg-indigo-900 text-indigo-300 hover:text-white border border-indigo-800/60 text-[11px] font-medium transition-all"
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      {/* Self-Healing & Physics Presets */}
      {action === 'selfheal' && (
        <div className="flex items-center gap-2 text-xs overflow-x-auto pb-1 scrollbar-none">
          <span className="text-emerald-400 shrink-0 font-medium">⚡ Self-Healing Presets:</span>
          {[
            { 
              label: 'Python Relativistic Momentum Bug', 
              lang: 'Python',
              prompt: 'Deeply analyze this Python script, identify the relativistic singularity and zero-division edge case, and explain the step-by-step fix for mobile',
              code: `def calculate_particle_momentum(energy, rest_mass, velocity_c):
    # Relativistic momentum calculation with potential division by zero
    lorentz_factor = 1 / (1 - (velocity_c ** 2)) ** 0.5
    momentum = rest_mass * velocity_c * lorentz_factor
    return momentum, energy / momentum`
            },
            { 
              label: 'Z-Wave Collision Recycling Calculus', 
              lang: 'Python',
              prompt: 'Derive and compute the topological matter-energy recycling flux tensor equation for Zain Mazhar Peerzada Z-Wave Theory, checking for tensor divergence conservation',
              code: `import sympy as sp
# Z-Wave Tensor Conservation Divergence Test
coords = sp.symbols('t x y z')
Z_tensor = sp.MatrixSymbol('Z', 4, 4)
# Calculate covariant divergence and check recycling flux invariance`
            },
            { 
              label: 'Mobile Async Race Condition Fix', 
              lang: 'TypeScript',
              prompt: 'Identify the closure race condition and unhandled Promise rejection in this mobile React/Node network hook, providing the step-by-step self-healed fix',
              code: `async function fetchMobileFeed(userIds) {
  let cache = [];
  userIds.forEach(async (id) => {
    const res = await api.get('/feed/' + id);
    cache.push(res.data);
  });
  return cache; // Race condition: returns empty array before promises resolve!
}`
            },
            { 
              label: 'PyTorch CUDA Tensor Shape Bug', 
              lang: 'Python',
              prompt: 'Fix the dimensional mismatch in this PyTorch batch multiplication and explain the fix step-by-step for a developer on mobile',
              code: `import torch
def batch_outer_product(a, b):
    # a: [batch_size, seq_len, dim]
    # b: [batch_size, dim, out_dim]
    return torch.matmul(a, b) # Error if inner dimensions or batch sizes do not match!`
            }
          ].map((preset) => (
            <button
              key={preset.label}
              onClick={() => {
                setLanguage(preset.lang);
                setInstruction(preset.prompt);
                setInputCode(preset.code);
              }}
              className="shrink-0 px-2.5 py-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 hover:text-white border border-emerald-600/60 text-[11px] font-medium transition-all shadow-[0_0_8px_rgba(16,185,129,0.25)]"
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      {/* Code Editor / Inputs */}
      <div className="bg-slate-900/90 border-2 border-emerald-500/50 rounded-2xl p-5 space-y-4 shadow-[0_0_25px_rgba(16,185,129,0.22)]">
        <div className="text-xs space-y-2">
          <label className="text-slate-300 block font-semibold">
            {action === 'debug' 
              ? 'Instructions for Debugger:' 
              : action === 'selfheal' 
              ? 'Self-Healing Task / Calculation Goal (Zain Mazhar Peerzada Co-Pilot):' 
              : 'Task Specification:'}
          </label>
          <input
            type="text"
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            className="w-full bg-slate-950 border border-emerald-500/40 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-400 focus:shadow-[0_0_12px_rgba(16,185,129,0.35)] text-sm"
          />
        </div>

        {(action === 'debug' || action === 'selfheal' || action === 'sandbox') && (
          <div className="text-xs space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-slate-300 block font-semibold">
                {action === 'sandbox'
                  ? 'Python 3 Script to Execute in AST-Guarded Sandbox:'
                  : action === 'selfheal'
                  ? 'Python Script / Physics Code / Problem Snippet to Analyze & Self-Heal:'
                  : 'Source Code to Inspect & Fix:'}
              </label>
              {action === 'sandbox' && (
                <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/70 border border-emerald-500/40 px-2 py-0.5 rounded">
                  Stdlib Guarded · 5s Timeout
                </span>
              )}
            </div>
            <textarea
              rows={7}
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              className="w-full bg-slate-950 border border-emerald-500/40 rounded-xl p-3 text-slate-200 font-mono text-xs focus:outline-none focus:border-emerald-400 focus:shadow-[0_0_12px_rgba(16,185,129,0.35)] leading-relaxed"
            />
          </div>
        )}

        {action === 'regex' && (
          <div className="text-xs space-y-2">
            <label className="text-slate-300 block font-semibold">Test Sample String:</label>
            <input
              type="text"
              value={regexTestStr}
              onChange={(e) => setRegexTestStr(e.target.value)}
              className="w-full bg-slate-950 border border-emerald-500/40 rounded-xl px-3 py-2 text-slate-200 font-mono text-xs focus:outline-none focus:border-emerald-400 focus:shadow-[0_0_12px_rgba(16,185,129,0.35)]"
            />
          </div>
        )}

        <div className="flex justify-end gap-2 flex-wrap">
          {(language === 'Python' || action === 'sandbox') && (action === 'selfheal' || action === 'debug' || action === 'sandbox') && (
            <button
              type="button"
              onClick={handleRunPythonSandbox}
              disabled={isRunningSandbox || !inputCode.trim()}
              className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 border border-cyan-300 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all disabled:opacity-50 shadow-[0_0_15px_rgba(6,182,212,0.45)]"
            >
              <Cpu className="w-4 h-4" />
              <span>{isRunningSandbox ? 'Executing Python 3...' : 'Run Real Python'}</span>
            </button>
          )}
          {action !== 'sandbox' && (
            <button
              onClick={handleRunCoder}
              disabled={isLoading}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 border border-emerald-300 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all disabled:opacity-50 shadow-[0_0_18px_rgba(16,185,129,0.5)]"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>
                {isLoading 
                  ? 'Analyzing & Self-Healing...' 
                  : action === 'selfheal' 
                  ? 'Execute Self-Healing Engine (Mobile)' 
                  : 'Execute ClaraCoder'}
              </span>
            </button>
          )}
        </div>

        {/* Real Python Sandbox Console Output */}
        {sandboxResult && (
          <div className="mt-4 pt-4 border-t border-cyan-900/60 space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-cyan-300">Python 3 Sandbox Output</span>
                <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                  sandboxResult.exitCode === 0
                    ? 'bg-emerald-950 border border-emerald-500/60 text-emerald-300'
                    : 'bg-rose-950 border border-rose-500/60 text-rose-300'
                }`}>
                  exitCode={sandboxResult.exitCode} · {sandboxResult.durationMs}ms
                </span>
              </div>
              {sandboxResult.runtime && (
                <span className="text-[11px] font-mono text-slate-400">{sandboxResult.runtime}</span>
              )}
            </div>

            {sandboxResult.blockedReason && (
              <div className="p-3 bg-amber-950/70 border border-amber-500/60 rounded-xl text-xs text-amber-200 font-mono">
                Sandbox Policy: {sandboxResult.blockedReason}
              </div>
            )}

            {sandboxResult.stdout && (
              <div>
                <div className="text-[11px] text-emerald-400 font-mono mb-1">stdout:</div>
                <pre className="p-3.5 bg-slate-950 border border-cyan-500/50 rounded-xl text-xs text-emerald-200 font-mono whitespace-pre-wrap overflow-x-auto">
                  {sandboxResult.stdout}
                </pre>
              </div>
            )}

            {sandboxResult.stderr && (
              <div>
                <div className="text-[11px] text-rose-400 font-mono mb-1">stderr:</div>
                <pre className="p-3.5 bg-rose-950/40 border border-rose-500/60 rounded-xl text-xs text-rose-200 font-mono whitespace-pre-wrap overflow-x-auto">
                  {sandboxResult.stderr}
                </pre>
              </div>
            )}
          </div>
        )}

        {/* Results Console */}
        {output && (
          <div className="mt-4 pt-4 border-t border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300">Analysis & Code Output:</span>
              <button
                onClick={handleCopy}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/40 rounded-lg flex items-center gap-1 font-semibold shadow-[0_0_10px_rgba(16,185,129,0.25)]"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="p-4 bg-slate-950/90 border-2 border-emerald-500/60 rounded-xl text-xs text-slate-200 overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed shadow-[0_0_22px_rgba(16,185,129,0.3)]">
              {output}
            </pre>
          </div>
        )}
      </div>

    </div>
  );
};
