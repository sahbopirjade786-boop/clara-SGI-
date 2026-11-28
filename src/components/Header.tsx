import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Mic,
  MicOff,
  ShieldCheck,
  Wifi,
  Volume2,
  Brain,
  Layers,
  Radio,
  Search,
  X,
  ArrowRight,
  Terminal,
  Activity,
  Gamepad2,
  Code2,
  FolderTree,
  Calendar,
  MessageSquare,
  Eye,
  Sliders,
  Cpu,
  Compass,
  Box,
  User,
  Database,
} from 'lucide-react';
import { MasterTab, PersonaType, LanguageCode, UserProfile } from '../types/clara';
import { VoiceState } from '../services/voiceService';

interface HeaderProps {
  activeTab: MasterTab;
  setActiveTab: (tab: MasterTab) => void;
  persona: PersonaType;
  setPersona: (p: PersonaType) => void;
  language: LanguageCode;
  setLanguage: (l: LanguageCode) => void;
  isWakeWordEnabled: boolean;
  toggleWakeWord: () => void;
  isOnline: boolean;
  onSimulateWakeWord: (prompt?: string) => void;
  currentUser?: UserProfile;
  onOpenLoginModal?: () => void;
  isGenerating?: boolean;
  thinkingActivity?: string;
  voiceState?: VoiceState;
  speakingText?: string | null;
  onCancelGenerating?: () => void;
  onStopVoice?: () => void;
}

const ALL_MODULES: Array<{ id: MasterTab; label: string; description: string; category: string; icon: any }> = [
  { id: 'chat', label: 'Neural Chat', description: 'Primary multimodal conversational intelligence and Imagen 3 generator', category: 'Core', icon: MessageSquare },
  { id: 'brain', label: '1. Brain', description: 'Cognitive reasoning engine, step-by-step trace & Duo API consensus', category: 'Master', icon: Brain },
  { id: 'voice', label: '2. Voice', description: 'Voice Engine, TTS synthesis, wake-word listener, pitch & volume controls', category: 'Master', icon: Volume2 },
  { id: 'connect', label: '3. Connect', description: 'Dual Wi-Fi / Cellular gateway & Bluetooth BLE peripheral integration', category: 'Master', icon: Wifi },
  { id: 'daily', label: '4. Daily', description: 'Habits, biometric attendance, smart alarms & daily schedule routines', category: 'Master', icon: Calendar },
  { id: 'files', label: '5. Files', description: 'Neural Document Vault, smart semantic search & knowledge indexer', category: 'Master', icon: FolderTree },
  { id: 'studio', label: '6. Studio', description: 'Creative media studio, SVG vector generator & Imagen 3 prompt lab', category: 'Master', icon: Sparkles },
  { id: 'coder', label: '7. Coder', description: 'Full-stack software engineer: TypeScript, Python, SQL, Regex & Debugging', category: 'Master', icon: Code2 },
  { id: 'search', label: '8. Search', description: 'Real-time live Google Search grounding with Perplexity-style citations', category: 'Master', icon: Search },
  { id: 'training', label: '☁️ Training', description: 'Continuous learning rule studio, user preference weights & cloud sync', category: 'Master', icon: Cpu },
  { id: 'ui', label: '9. UI', description: 'Dynamic interface builder, theme manager & adaptive workspace layout', category: 'Master', icon: Layers },
  { id: 'guard', label: '10. Guard', description: 'Security sentinel: zero-mock audit, model telemetry & health sandbox', category: 'Master', icon: ShieldCheck },
  { id: 'vision', label: '📷 Vision', description: 'Multi-image photo analysis (up to 5 photos) with cross-image reasoning', category: 'Superpower', icon: Eye },
  { id: 'predict', label: '🔮 Predict', description: 'Predictive analytics forecasting user workflows and system bottlenecks', category: 'Superpower', icon: Sparkles },
  { id: 'empathy', label: '💜 Empathy', description: 'Emotional intelligence matrix, active listening & tone sentiment radar', category: 'Superpower', icon: Activity },
  { id: 'optimize', label: '⚡ Optimize', description: 'Resource governor, latency optimizer & CPU/battery scaling profiles', category: 'Superpower', icon: Sliders },
  { id: 'gaming', label: '🎮 Gaming', description: 'Pole Gaming Arena: Valkyrie, Cajeta, Kitsune, Unicorn builds & aim drills', category: 'Specialized', icon: Gamepad2 },
  { id: 'aiml', label: '🧠 AI/ML Tech', description: 'Deep learning hub: PyTorch, LoRA fine-tuning, CUDA VRAM & model weights', category: 'Specialized', icon: Cpu },
  { id: 'oslink', label: '🛠️ OS-Link', description: 'Autonomous System Bridge: PC/Android macros, terminal runner & directory tree', category: 'Supercharged', icon: Terminal },
  { id: 'stream', label: '⚡ Stream', description: 'Real-Time Full-Duplex Voice Duplex with 28ms latency & fluid barge-in', category: 'Supercharged', icon: Radio },
  { id: 'graph', label: '3.0 Memory Vault', description: 'GraphRAG 3.0 Loss-Free Vault: Z-Wave theory, space flight, self-healing code & time-decay', category: 'Supercharged', icon: Database },
  { id: 'aether', label: '🧭 Aether 3D', description: 'Relativistic Space Navigation & Time-Dilation Mission Computer (Function 43)', category: 'Futuristic', icon: Compass },
  { id: 'holodeck', label: '🧊 HoloDeck 3D', description: 'Live Equation-to-3D Hologram Reality Sculptor & Surface Lab (Function 44)', category: 'Futuristic', icon: Box },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  persona,
  setPersona,
  language,
  setLanguage,
  isWakeWordEnabled,
  toggleWakeWord,
  isOnline,
  onSimulateWakeWord,
  currentUser,
  onOpenLoginModal,
  isGenerating = false,
  thinkingActivity = '',
  voiceState = 'idle',
  speakingText = null,
  onCancelGenerating,
  onStopVoice,
}) => {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [paletteSearch, setPaletteSearch] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredModules = ALL_MODULES.filter((m) => {
    if (!paletteSearch.trim()) return true;
    const q = paletteSearch.toLowerCase();
    return (
      m.label.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q)
    );
  });

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/70 px-4 lg:px-8 py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Clean Clara ZI Logo */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setActiveTab('chat')}
            className="flex items-center gap-2.5 text-left group focus:outline-none shrink-0"
            title="Return to Clara ZI Chat"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-shadow shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Brain className="w-5 h-5 text-indigo-400 transition-transform group-hover:scale-110" />
              </div>
            </div>
            <div>
              <span className="font-bold tracking-tight text-lg text-white whitespace-nowrap">Clara ZI</span>
              <p className="text-[11px] text-slate-400 hidden sm:block whitespace-nowrap">
                Zeta Intelligent
              </p>
            </div>
          </button>
        </div>

        {/* Right: Name-Switch Button (with Photo) + 3.0 Memory Vault + 3. Connect Together at the Top */}
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {/* Name & Photo Switch Button */}
          <button
            type="button"
            onClick={onOpenLoginModal}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 border border-slate-700 hover:border-cyan-400/70 text-slate-100 transition-colors whitespace-nowrap"
            title="Switch name and add or pick your photo"
          >
            {currentUser?.photo ? (
              <img
                src={currentUser.photo}
                alt={currentUser.name || 'User'}
                className="w-5 h-5 rounded-full object-cover border border-cyan-400/60 shrink-0"
              />
            ) : (
              <User className="w-4 h-4 text-cyan-400 shrink-0" />
            )}
            <span>{currentUser?.name || 'Zain'}</span>
            <span className="text-[10px] text-cyan-300 font-mono">Switch</span>
          </button>

          {/* 3.0 Memory Vault */}
          <button
            type="button"
            onClick={() => setActiveTab(activeTab === 'graph' ? 'chat' : 'graph')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              activeTab === 'graph'
                ? 'bg-indigo-600 border-indigo-400 text-white'
                : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-indigo-400/70 hover:text-white'
            }`}
            title="Open 3.0 Memory Vault"
          >
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            <span>3.0 Memory Vault</span>
          </button>

          {/* 3. Connect */}
          <button
            type="button"
            onClick={() => setActiveTab(activeTab === 'connect' ? 'chat' : 'connect')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              activeTab === 'connect'
                ? 'bg-indigo-600 border-indigo-400 text-white'
                : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-cyan-400/70 hover:text-white'
            }`}
            title="Open 3. Connect"
          >
            <Wifi className={`w-3.5 h-3.5 ${isOnline ? 'text-emerald-400' : 'text-amber-400'}`} />
            <span>3. Connect</span>
          </button>

          {activeTab !== 'chat' && (
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors whitespace-nowrap"
            >
              Chat
            </button>
          )}

          {/* Quick Command & Modules Palette Launcher */}
          <button
            type="button"
            onClick={() => setIsCommandPaletteOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-300 rounded-lg transition-colors whitespace-nowrap"
            title="Press ⌘K or Ctrl+K for all 20+ modules & automatic settings"
          >
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Modules</span>
            <kbd className="text-[10px] bg-slate-800 text-slate-400 px-1 rounded font-mono">⌘K</kbd>
          </button>
        </div>
      </div>

      {/* Interactive Command & Modules Palette Modal (⌘K) — Preserves all 20+ Master Modules + Persona/Lang/Voice controls */}
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-start justify-center pt-12 px-4">
          <div className="bg-slate-900 border border-slate-700 shadow-2xl rounded-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[82vh]">
            <div className="p-4 border-b border-slate-800 flex items-center gap-3">
              <Search className="w-5 h-5 text-cyan-400 shrink-0" />
              <input
                type="text"
                value={paletteSearch}
                onChange={(e) => setPaletteSearch(e.target.value)}
                autoFocus
                placeholder="Search any module (Brain, Voice, Coder, Studio, Aether 3D, HoloDeck 3D)..."
                className="w-full bg-transparent border-none text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-0"
              />
              <button
                type="button"
                onClick={() => setIsCommandPaletteOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Automatic-by-Command Quick State Controls (also controllable directly by chat command) */}
            <div className="px-4 py-2.5 bg-slate-950/60 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1 flex-wrap">
                <span className="text-slate-400 mr-1">Persona:</span>
                {(['mentor', 'companion', 'scientist', 'executive'] as PersonaType[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPersona(p)}
                    className={`px-2 py-0.5 rounded capitalize ${
                      persona === p ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 flex-wrap">
                <span className="text-slate-400 mr-1">Lang:</span>
                {[
                  { id: 'en', label: 'English' },
                  { id: 'hi', label: 'हिंदी' },
                  { id: 'mr', label: 'मराठी' },
                  { id: 'hinglish', label: 'Hinglish' },
                ].map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLanguage(l.id as LanguageCode)}
                    className={`px-2 py-0.5 rounded ${
                      language === l.id ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleWakeWord}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded ${
                    isWakeWordEnabled ? 'bg-emerald-900/70 text-emerald-300' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {isWakeWordEnabled ? <Radio className="w-3 h-3" /> : <MicOff className="w-3 h-3" />}
                  <span>Wake {isWakeWordEnabled ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsCommandPaletteOpen(false);
                    onSimulateWakeWord();
                  }}
                  className="px-2 py-0.5 rounded bg-slate-800 text-indigo-300 hover:text-white"
                >
                  Chime
                </button>
              </div>
            </div>

            {/* Modules List */}
            <div className="p-3 overflow-y-auto space-y-1.5">
              {filteredModules.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  No matching module found.
                </div>
              ) : (
                filteredModules.map((item) => {
                  const Icon = item.icon;
                  const isCurrent = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setIsCommandPaletteOpen(false);
                      }}
                      className={`w-full text-left p-3 rounded-xl border flex items-center justify-between transition-all group ${
                        isCurrent
                          ? 'bg-indigo-950/60 border-cyan-400 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-600 hover:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isCurrent ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 group-hover:text-indigo-400'
                        }`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-xs text-white">
                              {item.label}
                            </span>
                            <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                              {item.category}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 leading-tight mt-0.5 line-clamp-1">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-500 group-hover:text-indigo-300">
                        {isCurrent && (
                          <span className="text-[10px] text-indigo-400 font-medium">Active</span>
                        )}
                        <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
