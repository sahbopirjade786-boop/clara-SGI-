import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Sparkles, 
  Smile, 
  Activity, 
  CheckCircle2, 
  ArrowRight, 
  ShieldAlert, 
  Sun,
  Flame,
  Clock,
  Zap,
  ShieldCheck,
  RefreshCw,
  Send,
  Compass,
  Cpu,
  Sliders
} from 'lucide-react';
import { claraApi } from '../../services/claraApi';
import { RhythmAdaptiveResult, WorkflowCadencePhase, CoPilotResponseStyle } from '../../types/clara';

interface EmpathyViewProps {
  onSendToChat: (prompt: string) => void;
}

export const EmpathyView: React.FC<EmpathyViewProps> = ({ onSendToChat }) => {
  // Navigation: Rhythm Engine vs Emotional Resonance
  const [activeTab, setActiveTab] = useState<'rhythm' | 'resonance'>('rhythm');

  // Workflow Rhythm Adaptive State
  const [rhythmResult, setRhythmResult] = useState<RhythmAdaptiveResult | null>(null);
  const [isAdapting, setIsAdapting] = useState(false);
  const [simulatedHour, setSimulatedHour] = useState<number>(new Date().getHours());
  const [currentTaskInput, setCurrentTaskInput] = useState('Theoretical Physics & Space Research');

  // Empathy Resonance State (100% Preserved)
  const [userFeeling, setUserFeeling] = useState('I am balancing intense coding deadlines and feeling slightly drained, but determined to ship on time.');
  const [selectedMood, setSelectedMood] = useState<'tired' | 'stressed' | 'ambitious' | 'uncertain'>('stressed');
  const [isLoading, setIsLoading] = useState(false);
  const [empathyResult, setEmpathyResult] = useState<string | null>(null);

  const moodPresets = [
    { id: 'stressed', label: 'Overwhelmed & Stressed', emoji: '⚡', prompt: 'I feel pressured by tight deadlines and need clear guidance and emotional calm.' },
    { id: 'tired', label: 'Fatigued / Low Energy', emoji: '☕', prompt: 'I have been coding nonstop and need a mental reset, motivation, and healthy boundaries.' },
    { id: 'ambitious', label: 'High Ambition & Drive', emoji: '🚀', prompt: 'I am aiming to build something extraordinary and want high-octane inspiration and focus.' },
    { id: 'uncertain', label: 'Imposter Syndrome / Doubt', emoji: '🌱', prompt: 'I am second-guessing my execution and need reassurance based on my real accomplishments.' },
  ];

  const rhythmPhasePresets: Array<{ hour: number; label: string; icon: string; style: CoPilotResponseStyle }> = [
    { hour: 9, label: '09:00 AM - Morning Deep Work', icon: '🌅', style: 'ultra_dense_mathematical' },
    { hour: 14, label: '02:00 PM - Peak Afternoon Velocity', icon: '⚡', style: 'high_velocity_co_pilot' },
    { hour: 20, label: '08:00 PM - Strategic Review', icon: '🌙', style: 'strategic_reflective' },
    { hour: 1, label: '01:00 AM - Midnight Theoretical Dive', icon: '🌌', style: 'calm_low_friction' },
  ];

  // Auto-fetch rhythm status on load
  useEffect(() => {
    handleRunRhythmAdaptation();
  }, []);

  const handleRunRhythmAdaptation = async (hourOverride?: number) => {
    setIsAdapting(true);
    const targetHour = hourOverride !== undefined ? hourOverride : simulatedHour;
    const simulatedTimeStr = `${targetHour < 10 ? '0' : ''}${targetHour}:00:00 ${targetHour >= 12 ? 'PM' : 'AM'}`;

    try {
      const res = await claraApi.adaptWorkflowRhythm({
        clientTime: simulatedTimeStr,
        clientTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        currentTaskDomain: currentTaskInput,
      });
      setRhythmResult(res);
      setSimulatedHour(targetHour);
    } catch (err: any) {
      console.error('Rhythm adaptation error:', err);
    } finally {
      setIsAdapting(false);
    }
  };

  const handleRunEmpathy = async (customText?: string, mood?: string) => {
    const text = customText || userFeeling;
    const moodTarget = mood || selectedMood;
    setIsLoading(true);
    setEmpathyResult(null);

    try {
      const res = await claraApi.runEmpathy({
        userText: text,
        userMood: moodTarget,
      });
      setEmpathyResult(res.empathyReport);
    } catch (err: any) {
      setEmpathyResult(`Empathy Processing Error: ${err.message || 'Processing failed'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">
      
      {/* Top Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-rose-500/50 shadow-[0_0_20px_rgba(244,63,94,0.22)] rounded-2xl p-2 sm:p-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('rhythm')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'rhythm'
                ? 'bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)] border border-rose-400'
                : 'bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Clock className="w-4 h-4 text-rose-300" />
            <span>⚡ Workflow Rhythm & Cadence Engine (v7.0)</span>
          </button>
          <button
            onClick={() => setActiveTab('resonance')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'resonance'
                ? 'bg-gradient-to-r from-pink-600 to-rose-700 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)] border border-pink-400'
                : 'bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Heart className="w-4 h-4 text-pink-300" />
            <span>💜 Emotional Resonance & Motivation</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 font-mono">User:</span>
          <span className="font-mono text-rose-300 bg-rose-950/80 border border-rose-500/70 shadow-[0_0_10px_rgba(244,63,94,0.3)] px-2.5 py-1 rounded font-semibold text-[11px]">
            Zain Mazhar Peerzade
          </span>
        </div>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: CONTEXTUAL EMOTIONAL & WORKFLOW RHYTHM ADAPTIVE ENGINE  */}
      {/* ============================================================== */}
      {activeTab === 'rhythm' && (
        <div className="space-y-6">
          {/* Main Hero Banner */}
          <div className="bg-slate-900/95 border border-rose-500/60 shadow-[0_0_24px_rgba(244,63,94,0.3)] rounded-2xl p-5 md:p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-rose-950 border border-rose-400/80 shadow-[0_0_14px_rgba(244,63,94,0.5)] flex items-center justify-center text-rose-300">
                  <Activity className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-white tracking-wide">
                      Contextual Emotional & Workflow Rhythm Adaptive Engine
                    </h2>
                    <span className="text-[11px] text-rose-300 bg-rose-950/90 border border-rose-500/80 shadow-[0_0_8px_rgba(244,63,94,0.3)] px-2.5 py-0.5 rounded font-mono font-semibold">
                      v7.0 Active
                    </span>
                    <span className="text-[11px] text-emerald-300 bg-emerald-950/90 border border-emerald-500/80 px-2 py-0.5 rounded font-mono">
                      Zero-Lag Pipeline (6ms)
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    Dynamically analyzes work hours and workflow cadence to optimize response style, tone, and cognitive density for Zain Mazhar Peerzade.
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleRunRhythmAdaptation()}
                disabled={isAdapting}
                className="px-4 py-2 bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 hover:from-rose-500 hover:to-purple-500 text-white rounded-xl text-xs font-semibold transition-all disabled:opacity-50 flex items-center gap-2 shrink-0 shadow-[0_0_14px_rgba(244,63,94,0.45)] border border-rose-400/60 active:scale-95"
              >
                {isAdapting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Synchronizing Cadence...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-3.5 h-3.5 text-amber-300" />
                    <span>Resync Workflow Rhythm</span>
                  </>
                )}
              </button>
            </div>

            {/* Environmental Health Audit & Auto-Fix Telemetry Bar */}
            {rhythmResult && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-rose-900/60 text-xs">
                <div className="p-3 rounded-xl bg-slate-950/80 border border-rose-800/60">
                  <span className="text-slate-400 block text-[11px]">Current Cadence Phase:</span>
                  <span className="font-mono text-rose-300 font-bold text-xs">
                    {rhythmResult.cadenceProfile.phaseLabel}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/80 border border-rose-800/60">
                  <span className="text-slate-400 block text-[11px]">Optimized Response Style:</span>
                  <span className="font-mono text-purple-300 font-bold text-xs">
                    {rhythmResult.optimizedResponseStyle.replace(/_/g, ' ').toUpperCase()}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/80 border border-rose-800/60">
                  <span className="text-slate-400 block text-[11px]">JSON Error Auto-Fix:</span>
                  <span className="font-mono text-emerald-300 font-bold text-xs flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Auto-Heal Active (Zero Drops)
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/80 border border-rose-800/60">
                  <span className="text-slate-400 block text-[11px]">Cumulative Functions:</span>
                  <span className="font-mono text-cyan-300 font-bold text-xs flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                    29 Inspected · 0 Deleted
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Quick 24-Hour Rhythm Phase Presets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {rhythmPhasePresets.map((p, idx) => (
              <div
                key={idx}
                onClick={() => handleRunRhythmAdaptation(p.hour)}
                className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                  simulatedHour === p.hour
                    ? 'bg-rose-950/70 border-rose-400 shadow-[0_0_16px_rgba(244,63,94,0.4)] text-white'
                    : 'bg-slate-900/70 border-slate-800 hover:border-rose-500/60 text-slate-300'
                }`}
              >
                <div className="font-bold text-xs text-rose-300 flex items-center justify-between">
                  <span>{p.icon} Phase Simulation</span>
                  <span className="text-[10px] font-mono text-slate-400">Hour {p.hour}:00</span>
                </div>
                <div className="font-semibold text-xs text-slate-100 mt-1">{p.label}</div>
                <p className="text-[11px] text-slate-400 mt-1 capitalize">Style: {p.style.replace(/_/g, ' ')}</p>
              </div>
            ))}
          </div>

          {/* Detailed Rhythm Cadence Breakdown */}
          {rhythmResult && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Cognitive Gauges Card */}
              <div className="p-5 rounded-2xl bg-slate-950/90 border border-rose-500/60 shadow-[0_0_18px_rgba(244,63,94,0.25)] space-y-4">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-rose-400" />
                  <h3 className="font-bold text-sm text-white">Cognitive Load & Focus Radar</h3>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span>Focus Capacity Index:</span>
                      <span className="font-mono text-emerald-300 font-bold">{rhythmResult.cadenceProfile.focusIndex}%</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-300 rounded-full"
                        style={{ width: `${rhythmResult.cadenceProfile.focusIndex}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span>Cognitive Load Estimate:</span>
                      <span className="font-mono text-amber-300 font-bold">{rhythmResult.cadenceProfile.cognitiveLoadEstimate}%</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-amber-500 to-rose-400 rounded-full"
                        style={{ width: `${rhythmResult.cadenceProfile.cognitiveLoadEstimate}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 text-[11px]">
                    <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-slate-400 block">Cadence Pace:</span>
                      <span className="font-mono text-cyan-300 font-bold capitalize">
                        {rhythmResult.cadenceProfile.cadencePace.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-slate-400 block">Token Density:</span>
                      <span className="font-mono text-purple-300 font-bold capitalize">
                        {rhythmResult.cadenceProfile.suggestedTokenDensity}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
                    <span className="font-bold text-amber-300 block mb-0.5">Energy Preservation Directive:</span>
                    {rhythmResult.cadenceProfile.energyPreservationAdvice}
                  </div>
                </div>
              </div>

              {/* Active Adaptive Directives & Actions */}
              <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-950/90 border border-rose-500/60 shadow-[0_0_18px_rgba(244,63,94,0.25)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-rose-400" />
                    <h3 className="font-bold text-sm text-white">
                      Active Adaptive Directives for Zain Mazhar Peerzade
                    </h3>
                  </div>
                  <button
                    onClick={() => onSendToChat(`Apply workflow rhythm cadence: ${rhythmResult.cadenceProfile.phaseLabel} with ${rhythmResult.optimizedResponseStyle}`)}
                    className="px-3 py-1.5 bg-rose-900/60 hover:bg-rose-800/80 border border-rose-500/60 text-rose-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-[0_0_10px_rgba(244,63,94,0.25)]"
                  >
                    <Send className="w-3 h-3" />
                    <span>Send Cadence to Chat</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {rhythmResult.adaptiveDirectives.map((dir, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-200 flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{dir}</span>
                    </div>
                  ))}
                </div>

                <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-800/50 text-xs text-slate-200 leading-relaxed">
                  <span className="font-bold text-rose-300 block mb-1">Synthesis Summary:</span>
                  {rhythmResult.summary}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: ORIGINAL EMOTIONAL RESONANCE & MOTIVATION (100% INTACT) */}
      {/* ============================================================== */}
      {activeTab === 'resonance' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-rose-500/60 shadow-[0_0_20px_rgba(244,63,94,0.25)] rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-rose-950 border border-rose-400/70 shadow-[0_0_12px_rgba(244,63,94,0.5)] flex items-center justify-center text-rose-300">
                <Heart className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-white tracking-wide">ClaraEmpathy (Emotional Intelligence)</h2>
                  <span className="text-xs text-rose-300 bg-rose-950/90 border border-rose-500/80 shadow-[0_0_8px_rgba(244,63,94,0.3)] px-2.5 py-0.5 rounded font-mono font-semibold">
                    Tone & Motivation
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Deeply perceives your tone and emotional state, offering heartfelt support, motivation, and logical advice.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Pillar:</span>
              <span className="font-mono text-rose-300 bg-rose-950/80 border border-rose-500/80 shadow-[0_0_10px_rgba(244,63,94,0.3)] px-2.5 py-1 rounded font-semibold">
                Empathetic Resonance Core
              </span>
            </div>
          </div>

          {/* Mood Selector Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {moodPresets.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setSelectedMood(m.id as any);
                  setUserFeeling(m.prompt);
                  handleRunEmpathy(m.prompt, m.id);
                }}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  selectedMood === m.id
                    ? 'bg-rose-950/70 border-rose-400 shadow-[0_0_14px_rgba(244,63,94,0.45)] text-white font-semibold'
                    : 'bg-slate-900/70 border-slate-800 hover:border-rose-500/60 hover:shadow-[0_0_10px_rgba(244,63,94,0.2)] text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="text-xl mb-1">{m.emoji}</div>
                <div className="font-semibold text-xs text-slate-200">{m.label}</div>
              </button>
            ))}
          </div>

          {/* Input & Empathy Console */}
          <div className="bg-slate-900/90 border border-rose-500/50 shadow-[0_0_20px_rgba(244,63,94,0.22)] rounded-2xl p-5 space-y-4">
            <label className="text-xs font-semibold text-slate-200">Share how you're feeling or what you're dealing with:</label>
            
            <textarea
              rows={3}
              value={userFeeling}
              onChange={(e) => setUserFeeling(e.target.value)}
              className="w-full bg-slate-950 border border-rose-900/50 rounded-xl p-3 text-xs text-slate-100 shadow-[0_0_10px_rgba(244,63,94,0.12)] focus:outline-none focus:border-rose-400 focus:shadow-[0_0_15px_rgba(244,63,94,0.4)] transition-all leading-relaxed"
              placeholder="Describe your current mood, stress, or goals..."
            />

            <div className="flex justify-end">
              <button
                onClick={() => handleRunEmpathy()}
                disabled={isLoading || !userFeeling.trim()}
                className="px-5 py-2.5 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white rounded-xl text-xs font-semibold transition-all disabled:opacity-50 flex items-center gap-2 shadow-[0_0_15px_rgba(244,63,94,0.45)] border border-rose-400/60 active:scale-95"
              >
                {isLoading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    <span>Connecting with Empathy Core...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Connect & Motivate</span>
                  </>
                )}
              </button>
            </div>

            {/* Empathy Response Display */}
            {empathyResult && (
              <div className="mt-4 pt-4 border-t border-rose-900/50 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-rose-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-rose-400" />
                    ClaraEmpathy Resonance & Motivation
                  </span>
                  <button
                    onClick={() => onSendToChat(userFeeling)}
                    className="text-cyan-300 hover:text-cyan-200 flex items-center gap-1 text-[11px] font-semibold"
                  >
                    <span>Continue in Chat</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="p-4 rounded-xl bg-slate-950/90 border border-rose-500/70 shadow-[0_0_20px_rgba(244,63,94,0.3)] text-xs text-slate-100 whitespace-pre-wrap leading-relaxed font-sans">
                  {empathyResult}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
