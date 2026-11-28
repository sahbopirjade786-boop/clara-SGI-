import React, { useState } from 'react';
import { 
  Cpu, 
  Brain, 
  Terminal, 
  Layers, 
  ShieldCheck, 
  HardDrive, 
  Zap, 
  Copy, 
  Check, 
  Play, 
  Sparkles, 
  Calculator, 
  Binary, 
  Code2, 
  Activity, 
  Sliders,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

interface AimlTechnicalViewProps {
  onSendToChat: (prompt: string) => void;
}

export const AimlTechnicalView: React.FC<AimlTechnicalViewProps> = ({ onSendToChat }) => {
  const [activeSection, setActiveSection] = useState<'vram' | 'lora' | 'dl_math' | 'transformer' | 'safety' | 'python'>('vram');

  // VRAM Calculator State
  const [modelSizeB, setModelSizeB] = useState<number>(8); // 8 Billion params
  const [quantPrecision, setQuantPrecision] = useState<'fp16' | 'int8' | 'int4' | 'gguf_q4' | 'fp32'>('int4');
  const [contextTokens, setContextTokens] = useState<number>(8192);
  const [batchSize, setBatchSize] = useState<number>(1);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // LoRA State
  const [loraRank, setLoraRank] = useState<number>(16);
  const [loraAlpha, setLoraAlpha] = useState<number>(32);
  const [targetAllLinear, setTargetAllLinear] = useState<boolean>(true);

  // Bytes per parameter based on quantization
  const bytesPerParamMap = {
    fp32: 4.0,
    fp16: 2.0,
    int8: 1.0,
    int4: 0.55,
    gguf_q4: 0.52,
  };

  const bytesPerParam = bytesPerParamMap[quantPrecision];
  const weightVramGB = (modelSizeB * bytesPerParam);

  // Approximate KV Cache calculation: 2 * n_layers * n_kv_heads * head_dim * seq_len * batch_size * bytes_per_elem
  // Standard 8B model: 32 layers, 8 KV heads, 128 head_dim
  const kvHeads = modelSizeB >= 70 ? 8 : (modelSizeB <= 3 ? 4 : 8);
  const nLayers = modelSizeB >= 70 ? 80 : (modelSizeB <= 3 ? 24 : 32);
  const headDim = 128;
  const kvCacheBytes = 2 * nLayers * kvHeads * headDim * contextTokens * batchSize * 2; // FP16 KV cache
  const kvCacheGB = kvCacheBytes / (1024 * 1024 * 1024);

  // Context & activation buffer overhead
  const activationOverheadGB = (batchSize * contextTokens * 0.00015) + 1.2; // ~1.2 - 2.5 GB PyTorch CUDA overhead
  const totalVramGB = weightVramGB + kvCacheGB + activationOverheadGB;
  const recommendedVramGB = Math.ceil(totalVramGB * 1.15); // 15% safety margin

  // LoRA calculation
  // Base 8B model has ~8,000,000,000 params. 7 projection matrices per layer across 32 layers.
  // Each LoRA adapter adds 2 * d_model * rank params per targeted linear projection.
  const dModel = modelSizeB >= 70 ? 8192 : 4096;
  const numTargetMatrices = targetAllLinear ? 7 : 2; // q, k, v, o, gate, up, down vs q, v
  const trainableParams = (2 * dModel * loraRank) * numTargetMatrices * nLayers;
  const trainableMillion = (trainableParams / 1_000_000).toFixed(2);
  const trainablePct = ((trainableParams / (modelSizeB * 1_000_000_000)) * 100).toFixed(3);
  const adapterSizeMB = ((trainableParams * 2) / (1024 * 1024)).toFixed(1); // FP16 adapter

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/95 border-2 border-indigo-500/60 rounded-2xl p-5 shadow-[0_0_28px_rgba(99,102,241,0.3)] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex items-center gap-3.5 z-10">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-900 via-indigo-950 to-slate-900 border-2 border-indigo-400/80 flex items-center justify-center text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.5)]">
            <Brain className="w-6 h-6 text-indigo-400 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <span>AI & Deep Learning Engineering Core</span>
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              </h2>
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-indigo-950/90 border border-indigo-400 text-indigo-200 font-semibold shadow-[0_0_10px_rgba(99,102,241,0.35)]">
                Technical Niche Active
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5 max-w-2xl">
              Python, NumPy, Pandas, Linear Algebra, Calculus, PyTorch, Transformers, LoRA/QLoRA, RLHF Safety, Quantization & Local Hardware Deployment for Zain.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono z-10">
          <div className="px-3.5 py-1.5 rounded-lg bg-slate-950/90 border border-indigo-500/60 text-slate-200 flex items-center gap-2 shadow-[0_0_10px_rgba(99,102,241,0.3)]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>⚡ CUDA / MPS / CPU Engine: Ready</span>
          </div>
        </div>
      </div>

      {/* Technical Navigation Sub-Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-800 pb-2 text-xs overflow-x-auto scrollbar-none">
        {[
          { id: 'vram', label: '📊 VRAM & RAM Budgeting', icon: HardDrive },
          { id: 'lora', label: '⚡ LoRA & QLoRA Lab', icon: Sliders },
          { id: 'transformer', label: '📐 Transformers & MHA', icon: Layers },
          { id: 'dl_math', label: '⚡ PyTorch & Backprop', icon: Terminal },
          { id: 'safety', label: '🛡️ RLHF & Alignment', icon: ShieldCheck },
          { id: 'python', label: '🐍 Python, NumPy & Pandas', icon: Code2 },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-semibold transition-all whitespace-nowrap ${
                activeSection === tab.id
                  ? 'bg-indigo-950/90 text-indigo-200 border-2 border-indigo-400 shadow-[0_0_14px_rgba(99,102,241,0.45)]'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1: VRAM & LOCAL HARDWARE CALCULATOR */}
      {activeSection === 'vram' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls */}
          <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-sm flex items-center gap-2">
                <Calculator className="w-4 h-4 text-indigo-400" />
                Hardware Configuration
              </span>
              <span className="text-slate-400">LLM Resource Sizer</span>
            </div>

            {/* Model Size */}
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">Model Parameter Count:</label>
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { label: '1B', val: 1 },
                  { label: '3B', val: 3 },
                  { label: '8B', val: 8 },
                  { label: '14B', val: 14 },
                  { label: '70B', val: 70 },
                ].map((m) => (
                  <button
                    key={m.val}
                    onClick={() => setModelSizeB(m.val)}
                    className={`py-1.5 rounded-lg font-mono transition-all ${
                      modelSizeB === m.val
                        ? 'bg-indigo-600 text-white font-bold'
                        : 'bg-slate-950 text-slate-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantization */}
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">Quantization / Precision:</label>
              <div className="grid grid-cols-3 gap-1.5 font-mono">
                {[
                  { id: 'int4', label: 'INT4 / AWQ' },
                  { id: 'gguf_q4', label: 'GGUF Q4_K_M' },
                  { id: 'int8', label: 'INT8' },
                  { id: 'fp16', label: 'FP16 / BF16' },
                  { id: 'fp32', label: 'FP32' },
                ].map((q) => (
                  <button
                    key={q.id}
                    onClick={() => setQuantPrecision(q.id as any)}
                    className={`py-1.5 rounded-lg text-[11px] transition-all ${
                      quantPrecision === q.id
                        ? 'bg-indigo-600 text-white font-bold'
                        : 'bg-slate-950 text-slate-400 hover:text-white'
                    }`}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Context Window */}
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">Context Window (Tokens):</label>
              <div className="grid grid-cols-4 gap-1.5 font-mono text-[11px]">
                {[2048, 4096, 8192, 32768].map((ctx) => (
                  <button
                    key={ctx}
                    onClick={() => setContextTokens(ctx)}
                    className={`py-1.5 rounded-lg transition-all ${
                      contextTokens === ctx
                        ? 'bg-indigo-600 text-white font-bold'
                        : 'bg-slate-950 text-slate-400 hover:text-white'
                    }`}
                  >
                    {(ctx / 1024).toFixed(0)}k tokens
                  </button>
                ))}
              </div>
            </div>

            {/* Batch Size */}
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">Concurrent Batch Size:</label>
              <div className="grid grid-cols-3 gap-1.5 font-mono text-[11px]">
                {[1, 4, 8].map((b) => (
                  <button
                    key={b}
                    onClick={() => setBatchSize(b)}
                    className={`py-1.5 rounded-lg transition-all ${
                      batchSize === b
                        ? 'bg-indigo-600 text-white font-bold'
                        : 'bg-slate-950 text-slate-400 hover:text-white'
                    }`}
                  >
                    Batch = {b}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => onSendToChat(`How do I deploy a ${modelSizeB}B model in ${quantPrecision.toUpperCase()} with ${contextTokens} tokens context on CPU, GPU, or local RAM using llama.cpp and Ollama?`)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Ask Clara for Hardware Execution Guide</span>
            </button>
          </div>

          {/* Results Display */}
          <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              VRAM & Local RAM Allocation Breakdown
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Model Weights</span>
                <span className="text-base font-bold text-indigo-400 font-mono mt-1 block">
                  {weightVramGB.toFixed(2)} GB
                </span>
                <span className="text-[10px] text-slate-500 font-mono">{bytesPerParam} B/param</span>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">KV Cache Memory</span>
                <span className="text-base font-bold text-emerald-400 font-mono mt-1 block">
                  {kvCacheGB.toFixed(2)} GB
                </span>
                <span className="text-[10px] text-slate-500 font-mono">{(contextTokens / 1024).toFixed(0)}k × B={batchSize}</span>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">CUDA Context</span>
                <span className="text-base font-bold text-amber-400 font-mono mt-1 block">
                  {activationOverheadGB.toFixed(2)} GB
                </span>
                <span className="text-[10px] text-slate-500 font-mono">Buffers & Stacks</span>
              </div>

              <div className="bg-indigo-950/60 border border-indigo-700/80 p-3 rounded-xl shadow-inner">
                <span className="text-[10px] text-indigo-300 uppercase tracking-wider block font-bold">Total Recommended</span>
                <span className="text-base font-extrabold text-white font-mono mt-1 block">
                  {recommendedVramGB} GB VRAM
                </span>
                <span className="text-[10px] text-indigo-400 font-mono">Includes +15% margin</span>
              </div>
            </div>

            {/* Hardware Feasibility Matrix */}
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 flex items-start gap-3">
                <div className="w-6 h-6 rounded-md bg-emerald-950 border border-emerald-800 text-emerald-400 flex items-center justify-center shrink-0 font-bold text-xs mt-0.5">
                  GPU
                </div>
                <div>
                  <strong className="text-white block font-medium">NVIDIA GPU Target (RTX 3060/4060/4090/A100):</strong>
                  <span className="text-slate-300">
                    {recommendedVramGB <= 8 ? (
                      <span className="text-emerald-400 font-semibold">✓ Fits fully in 8GB VRAM (e.g. RTX 3060 / 4060). Peak generation speed ~45-60 tok/s.</span>
                    ) : recommendedVramGB <= 16 ? (
                      <span className="text-indigo-400 font-semibold">✓ Fits in 16GB VRAM (e.g. RTX 4080 / T4 / V100). Smooth throughput.</span>
                    ) : recommendedVramGB <= 24 ? (
                      <span className="text-amber-400 font-semibold">⚠ Requires 24GB VRAM (RTX 3090 / 4090) or dual-GPU split.</span>
                    ) : (
                      <span className="text-rose-400 font-semibold">⚠ Multi-GPU required (e.g., 2×A100 80GB or 4×RTX 4090 via vLLM pipeline parallelism).</span>
                    )}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 flex items-start gap-3">
                <div className="w-6 h-6 rounded-md bg-indigo-950 border border-indigo-800 text-indigo-400 flex items-center justify-center shrink-0 font-bold text-xs mt-0.5">
                  RAM
                </div>
                <div>
                  <strong className="text-white block font-medium">CPU & Unified Memory Offload (Ollama / llama.cpp):</strong>
                  <span className="text-slate-300">
                    Needs at least <strong>{Math.ceil(totalVramGB + 4)} GB</strong> of system RAM (DDR4/DDR5 or Apple Silicon M1/M2/M3 Unified RAM).
                    Apple Silicon Metal MPS achieves near-GPU throughput due to high memory bandwidth (100–400 GB/s).
                  </span>
                </div>
              </div>
            </div>

            {/* Quick terminal launch command */}
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono">
              <div className="flex items-center justify-between text-slate-400 mb-1.5">
                <span>Direct CLI Launch (Ollama / vLLM):</span>
                <button
                  onClick={() => copyToClipboard(`ollama run llama3:8b-instruct-q4_K_M`, 'cli')}
                  className="text-indigo-400 hover:text-white flex items-center gap-1"
                >
                  {copiedCode === 'cli' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>Copy</span>
                </button>
              </div>
              <div className="text-emerald-400 select-all overflow-x-auto">
                ollama run llama3:{modelSizeB}b-instruct-q4_K_M --num-ctx {contextTokens}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: LORA & QLORA LAB */}
      {activeSection === 'lora' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-400" />
              PEFT & QLoRA Configurator
            </h3>

            {/* Rank Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <label className="text-slate-300 font-medium">LoRA Rank ($r$):</label>
                <span className="text-indigo-400 font-mono font-bold">{loraRank}</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 font-mono">
                {[8, 16, 32, 64].map((r) => (
                  <button
                    key={r}
                    onClick={() => setLoraRank(r)}
                    className={`py-1.5 rounded-lg ${
                      loraRank === r ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-950 text-slate-400'
                    }`}
                  >
                    r = {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Alpha Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <label className="text-slate-300 font-medium">Scaling Factor ($\alpha$):</label>
                <span className="text-indigo-400 font-mono font-bold">{loraAlpha}</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 font-mono">
                {[16, 32, 64, 128].map((a) => (
                  <button
                    key={a}
                    onClick={() => setLoraAlpha(a)}
                    className={`py-1.5 rounded-lg ${
                      loraAlpha === a ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-950 text-slate-400'
                    }`}
                  >
                    α = {a}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500">Effective adapter scale: α/r = {(loraAlpha / loraRank).toFixed(2)}</p>
            </div>

            {/* Target Linear Modules */}
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium">Target Linear Modules:</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setTargetAllLinear(true)}
                  className={`p-2 rounded-xl text-left border ${
                    targetAllLinear 
                      ? 'bg-indigo-950/80 border-indigo-600 text-white' 
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <strong className="block text-white text-[11px]">All Linear (Recommended)</strong>
                  <span className="text-[10px] text-slate-400">q, k, v, o, gate, up, down</span>
                </button>
                <button
                  onClick={() => setTargetAllLinear(false)}
                  className={`p-2 rounded-xl text-left border ${
                    !targetAllLinear 
                      ? 'bg-indigo-950/80 border-indigo-600 text-white' 
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <strong className="block text-white text-[11px]">Attention Only</strong>
                  <span className="text-[10px] text-slate-400">q_proj, v_proj only</span>
                </button>
              </div>
            </div>

            {/* Mathematical Summary Card */}
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <span className="text-[11px] font-bold text-slate-300 uppercase block">Adapter Footprint</span>
              <div className="flex justify-between">
                <span className="text-slate-400">Trainable Parameters:</span>
                <span className="font-mono text-emerald-400 font-bold">{trainableMillion} M ({trainablePct}%)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">LoRA Checkpoint Size:</span>
                <span className="font-mono text-indigo-400 font-bold">{adapterSizeMB} MB</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Frozen Base Parameters:</span>
                <span className="font-mono text-slate-300">~8.00 Billion</span>
              </div>
            </div>
          </div>

          {/* Executable Python Script */}
          <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-xs flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                Production QLoRA Python Script (PEFT + SFTTrainer)
              </span>
              <button
                onClick={() => copyToClipboard(`import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
from trl import SFTTrainer, SFTConfig

# 1. 4-bit NF4 Quantization configuration
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16,
    bnb_4bit_use_double_quant=True
)

# 2. Load Base Model in 4-bit
model_id = "meta-llama/Meta-Llama-3-8B-Instruct"
model = AutoModelForCausalLM.from_pretrained(
    model_id,
    quantization_config=bnb_config,
    device_map="auto"
)
model = prepare_model_for_kbit_training(model)

# 3. Configure LoRA
peft_config = LoraConfig(
    r=${loraRank},
    lora_alpha=${loraAlpha},
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"] if ${targetAllLinear} else ["q_proj", "v_proj"],
    lora_dropout=0.05,
    bias="none",
    task_type="CAUSAL_LM"
)
model = get_peft_model(model, peft_config)
model.print_trainable_parameters()`, 'py-lora')}
                className="text-xs text-indigo-400 hover:text-white flex items-center gap-1"
              >
                {copiedCode === 'py-lora' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy Python Script</span>
              </button>
            </div>

            <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-emerald-300 font-mono text-[11px] overflow-x-auto leading-relaxed max-h-[380px]">
{`import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training

# 1. 4-bit NormalFloat (NF4) with Double Quantization
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16,
    bnb_4bit_use_double_quant=True
)

# 2. Load model into GPU with memory mapping
model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Meta-Llama-3-8B-Instruct",
    quantization_config=bnb_config,
    device_map="auto"
)
model = prepare_model_for_kbit_training(model)

# 3. LoRA Configuration (r=${loraRank}, alpha=${loraAlpha})
peft_config = LoraConfig(
    r=${loraRank},
    lora_alpha=${loraAlpha},
    target_modules=${targetAllLinear ? '["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"]' : '["q_proj", "v_proj"]'},
    lora_dropout=0.05,
    bias="none",
    task_type="CAUSAL_LM"
)

model = get_peft_model(model, peft_config)
model.print_trainable_parameters()
# Trainable: ~${trainableMillion}M params (${trainablePct}% of 8B)`}
            </pre>

            <button
              onClick={() => onSendToChat(`Explain how to run Supervised Fine-Tuning (SFT) on Llama 3 using LoRA rank ${loraRank} and alpha ${loraAlpha} with ChatML dataset formatting.`)}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask Clara for Complete SFT Training Pipeline</span>
            </button>
          </div>
        </div>
      )}

      {/* SECTION 3: TRANSFORMER ARCHITECTURE & ATTENTION */}
      {activeSection === 'transformer' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              Transformer Architecture, Scaled Dot-Product Attention & RoPE
            </h3>
            <span className="text-slate-400 font-mono">Q, K, V Attention Pipeline</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <strong className="text-white text-xs block font-bold">1. Scaled Dot-Product Attention</strong>
              <div className="p-2.5 bg-slate-900 rounded-lg font-mono text-[11px] text-indigo-300">
                Attention(Q, K, V) = softmax( (Q Kᵀ) / √dₖ + M ) V
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Dividing by √dₖ prevents dot products from scaling with dimension, preserving non-saturated gradients through the softmax operator.
              </p>
            </div>

            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <strong className="text-white text-xs block font-bold">2. Rotary Position Embeddings (RoPE)</strong>
              <div className="p-2.5 bg-slate-900 rounded-lg font-mono text-[11px] text-emerald-300">
                ⟨R_m q, R_n k⟩ = g(q, k, m - n)
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                RoPE encodes relative token distances by rotating 2D coordinate pairs in complex vector space, enabling long-context extrapolation.
              </p>
            </div>

            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <strong className="text-white text-xs block font-bold">3. Tokenization & Embeddings</strong>
              <div className="p-2.5 bg-slate-900 rounded-lg font-mono text-[11px] text-amber-300">
                BPE / SentencePiece Vocab (128k)
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Byte-Pair Encoding merges frequent character byte pairs into compact token representations, mapped into d_model dense vectors.
              </p>
            </div>
          </div>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
            <div className="flex justify-between items-center text-slate-300 font-mono text-xs">
              <span>Vectorized PyTorch FlashAttention Layer:</span>
              <button
                onClick={() => copyToClipboard(`import torch
import torch.nn as nn
import torch.nn.functional as F

class FlashAttention(nn.Module):
    def __init__(self, d_model=4096, n_heads=32):
        super().__init__()
        self.d_model = d_model
        self.n_heads = n_heads
        self.head_dim = d_model // n_heads
        self.qkv = nn.Linear(d_model, 3 * d_model, bias=False)
        self.out = nn.Linear(d_model, d_model, bias=False)
        
    def forward(self, x):
        B, S, D = x.shape
        qkv = self.qkv(x).reshape(B, S, 3, self.n_heads, self.head_dim).permute(2, 0, 3, 1, 4)
        q, k, v = qkv[0], qkv[1], qkv[2]
        out = F.scaled_dot_product_attention(q, k, v, is_causal=True)
        return self.out(out.permute(0, 2, 1, 3).reshape(B, S, D))`, 'torch-attn')}
                className="text-indigo-400 hover:text-white flex items-center gap-1"
              >
                {copiedCode === 'torch-attn' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy Code</span>
              </button>
            </div>
            <pre className="text-emerald-300 font-mono text-[11px] overflow-x-auto leading-relaxed">
{`# Multi-Head Attention using PyTorch 2.0+ scaled_dot_product_attention (FlashAttention)
import torch
import torch.nn as nn
import torch.nn.functional as F

class ModernSelfAttention(nn.Module):
    def __init__(self, d_model: int = 4096, n_heads: int = 32):
        super().__init__()
        self.head_dim = d_model // n_heads
        self.n_heads = n_heads
        self.qkv_proj = nn.Linear(d_model, 3 * d_model, bias=False)
        self.out_proj = nn.Linear(d_model, d_model, bias=False)
        
    def forward(self, x: torch.Tensor) -> torch.Tensor:
        B, S, D = x.shape
        qkv = self.qkv_proj(x).reshape(B, S, 3, self.n_heads, self.head_dim).permute(2, 0, 3, 1, 4)
        out = F.scaled_dot_product_attention(qkv[0], qkv[1], qkv[2], is_causal=True)
        return self.out_proj(out.permute(0, 2, 1, 3).reshape(B, S, D))`}
            </pre>
          </div>

          <button
            onClick={() => onSendToChat("Derive the gradient of Scaled Dot-Product Attention with respect to Queries and Keys, and explain how FlashAttention avoids materializing the S x S matrix in HBM memory.")}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 font-medium text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Ask Clara for Mathematical Proof of FlashAttention Memory Complexity</span>
          </button>
        </div>
      )}

      {/* SECTION 4: PYTORCH, WEIGHTS, BIASES, ACTIVATIONS & BACKPROP */}
      {activeSection === 'dl_math' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-indigo-400" />
              PyTorch, Weights, Biases, Activation Functions & Backpropagation
            </h3>
            <span className="text-slate-400 font-mono">Autograd & Chain Rule</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <strong className="text-white text-xs block font-bold">Weights & Biases ($z = Wx + b$)</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Weights W rotate and scale input feature vectors; biases b shift the affine decision boundary away from the origin.
                Initialization via Kaiming (He) Normal (σ = √(2 / n_in)) prevents vanishing/exploding activations across deep ReLU stacks.
              </p>
              <div className="p-2 bg-slate-900 rounded font-mono text-[11px] text-indigo-300">
                torch.nn.init.kaiming_normal_(layer.weight, nonlinearity='relu')
              </div>
            </div>

            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <strong className="text-white text-xs block font-bold">Activations: ReLU, GELU & SiLU</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                <strong>ReLU:</strong> $\max(0, z)$ — fast piecewise linear, gradient $= 1$ for positive values.<br />
                <strong>GELU:</strong> $z \cdot \Phi(z)$ — probabilistic gating with smooth non-zero gradient for negative values.<br />
                <strong>SiLU / Swish:</strong> $z \cdot \sigma(z)$ — self-gated activation used in Llama SwiGLU.
              </p>
            </div>
          </div>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
            <div className="flex justify-between items-center text-slate-300 font-mono text-xs">
              <span>Full PyTorch Training Step with Loss & AdamW:</span>
              <button
                onClick={() => copyToClipboard(`import torch
import torch.nn as nn
import torch.optim as optim

# Define Model Architecture
class MLP(nn.Module):
    def __init__(self, in_features=784, hidden=256, num_classes=10):
        super().__init__()
        self.fc1 = nn.Linear(in_features, hidden)
        self.act = nn.ReLU()
        self.fc2 = nn.Linear(hidden, num_classes)
        
    def forward(self, x):
        return self.fc2(self.act(self.fc1(x)))

model = MLP()
criterion = nn.CrossEntropyLoss()
optimizer = optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-2)

# Training loop step
x = torch.randn(32, 784)
y = torch.randint(0, 10, (32,))

optimizer.zero_grad(set_to_none=True)
logits = model(x)
loss = criterion(logits, y)
loss.backward()  # Backpropagation
optimizer.step() # Weight update
print(f"Step Loss: {loss.item():.4f}")`, 'torch-train')}
                className="text-indigo-400 hover:text-white flex items-center gap-1"
              >
                {copiedCode === 'torch-train' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy Training Code</span>
              </button>
            </div>
            <pre className="text-emerald-300 font-mono text-[11px] overflow-x-auto leading-relaxed">
{`# Autograd Computational Graph & Optimization Step
optimizer.zero_grad(set_to_none=True)
logits = model(x_batch)
loss = criterion(logits, y_labels) # CrossEntropyLoss includes LogSoftmax + NLLLoss
loss.backward()                    # Computes ∂Loss/∂W and ∂Loss/∂b via reverse-mode autodiff
torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0) # Gradient clipping
optimizer.step()                   # Updates weights: W_t = W_{t-1} - lr * m_t / (sqrt(v_t) + eps)`}
            </pre>
          </div>

          <button
            onClick={() => onSendToChat("Derive the backpropagation gradient equations for Cross-Entropy loss with Softmax, and explain why AdamW decouples weight decay from gradient updates.")}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 font-medium text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Ask Clara for Mathematical Derivation of AdamW Decoupled Weight Decay</span>
          </button>
        </div>
      )}

      {/* SECTION 5: RLHF & ALIGNMENT */}
      {activeSection === 'safety' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              RLHF Safety Alignment, Preventing Dangerous Outputs & Hallucination Mitigation
            </h3>
            <span className="text-slate-400 font-mono">DPO / PPO / Guardrails</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <strong className="text-white text-xs block font-bold">1. DPO vs RLHF</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Direct Preference Optimization directly optimizes the language model policy using log-ratio probabilities of preferred ($y_w$) and dispreferred ($y_l$) responses, eliminating reward model training instability.
              </p>
            </div>

            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <strong className="text-white text-xs block font-bold">2. Preventing Dangerous Outputs</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Defense-in-depth: Input classification guardrails (Llama Guard), system prompt negative boundaries, and logit masking for disallowed token sequences.
              </p>
            </div>

            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <strong className="text-white text-xs block font-bold">3. Hallucination Mitigation</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Retrieval-Augmented Verification (RAG), Self-Consistency sampling across temperature seeds, and Chain-of-Verification (CoVe) self-interrogation.
              </p>
            </div>
          </div>

          <button
            onClick={() => onSendToChat("Provide a step-by-step guide on training a model with DPO (Direct Preference Optimization) using Hugging Face TRL, including dataset format and loss curve monitoring.")}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 font-medium text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Ask Clara for Complete DPO Training Implementation</span>
          </button>
        </div>
      )}

      {/* SECTION 6: PYTHON, NUMPY & PANDAS */}
      {activeSection === 'python' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Code2 className="w-4 h-4 text-indigo-400" />
              Python Programming, NumPy Strides, Pandas Optimization & Math
            </h3>
            <span className="text-slate-400 font-mono">Vectorization & Memory Optimization</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <strong className="text-white text-xs block font-bold">NumPy Vectorization & Linear Algebra</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Leverages BLAS/LAPACK C bindings and contiguous memory buffers without Python GIL overhead. SVD factorizes matrices into orthogonal components ($A = U \Sigma V^T$).
              </p>
              <pre className="p-2.5 bg-slate-900 rounded font-mono text-[10px] text-emerald-300 overflow-x-auto">
{`import numpy as np
# Fast vectorized broadcasting & matrix multiplication
A = np.random.randn(1000, 256)
B = np.random.randn(256, 512)
C = np.dot(A, B) # O(N^3) executed via AVX-512 BLAS
U, S, Vt = np.linalg.svd(C[:100, :100]) # Eigen-decomposition`}
              </pre>
            </div>

            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <strong className="text-white text-xs block font-bold">Pandas Memory Downcasting & Chunking</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Downcasting 64-bit numerical types to 32/16-bit and converting repetitive string columns into categories reduces RAM footprint by up to 80%.
              </p>
              <pre className="p-2.5 bg-slate-900 rounded font-mono text-[10px] text-indigo-300 overflow-x-auto">
{`import pandas as pd
# Read massive multi-gigabyte CSVs in streaming chunks
for chunk in pd.read_csv("dataset.csv", chunksize=50000):
    chunk['category'] = chunk['category'].astype('category')
    chunk['val'] = pd.to_numeric(chunk['val'], downcast='float')
    process_features(chunk)`}
              </pre>
            </div>
          </div>

          <button
            onClick={() => onSendToChat("Write an end-to-end Python script using NumPy and Pandas for data preprocessing, SVD dimensionality reduction, and custom PyTorch dataset creation with zero memory duplication.")}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 font-medium text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Ask Clara for Vectorized Python Pipeline</span>
          </button>
        </div>
      )}

    </div>
  );
};
