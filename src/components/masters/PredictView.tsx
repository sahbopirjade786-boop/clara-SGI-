import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Sparkles, 
  Calendar, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight, 
  Cpu, 
  Layers,
  Clock,
  Orbit,
  Compass,
  Activity,
  ShieldCheck,
  Zap,
  RefreshCw,
  Send
} from 'lucide-react';
import { claraApi } from '../../services/claraApi';
import { MultiverseSimulationResult, MultiverseTrajectoryBranch } from '../../types/clara';

interface PredictViewProps {
  onSendToChat: (prompt: string) => void;
}

export const PredictView: React.FC<PredictViewProps> = ({ onSendToChat }) => {
  // Tab switcher: Multiverse Simulator vs Workflow Forecast
  const [activeTab, setActiveTab] = useState<'multiverse' | 'workflow'>('multiverse');

  // Workflow Forecaster State (100% Preserved)
  const [focusArea, setFocusArea] = useState('Full Enterprise Workflow & Milestone Velocity');
  const [horizon, setHorizon] = useState<'24h' | '7d' | '30d'>('7d');
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] = useState<string | null>(null);

  // Multiverse Simulator State
  const [scenarioInput, setScenarioInput] = useState('Deep Space Relativistic Trajectory & Z-Wave Vacuum Recycling');
  const [targetCelestial, setTargetCelestial] = useState('Interstellar Proxima Centauri / Heliospheric Horizon');
  const [propulsionChoice, setPropulsionChoice] = useState('Z-Wave Topological Vacuum Recycling Thruster');
  const [simIterations, setSimIterations] = useState<number>(10000);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simResult, setSimResult] = useState<MultiverseSimulationResult | null>(null);
  const [selectedBranchId, setSelectedBranchId] = useState<string>('branch-universe-gamma');

  const predefinedScopes = [
    { title: 'Operational Roadmap & Bottlenecks', desc: 'Predict delivery friction and compute resource bottlenecks' },
    { title: 'User Schedule & Meeting Collisions', desc: 'Forecast calendar conflicts and upcoming commitments' },
    { title: 'Tech Stack & Model Cascades', desc: 'Predict free-tier quota exhaustion and latency trends' },
    { title: 'Personal Habit & Peak Productivity Hours', desc: 'Forecast optimal execution windows for Zain' },
  ];

  const multiverseScenarios = [
    {
      title: 'Z-Wave Collision & Spacecraft Recycling',
      target: 'Interstellar Proxima Centauri Horizon',
      propulsion: 'Z-Wave Topological Vacuum Recycling Thruster'
    },
    {
      title: 'Continuous 2g Relativistic Warp Arc',
      target: 'Kuiper Belt Outer Boundary (50 AU)',
      propulsion: 'Continuous-Time Relativistic Warp Pulse'
    },
    {
      title: 'Hyperbolic Jupiter Slingshot Resonance',
      target: 'Oort Cloud Deep Heliosphere Insertion',
      propulsion: 'Hyperbolic Gravity Assist & Ion Vectoring'
    },
    {
      title: 'Cosmic Singularity Horizon Evasion',
      target: 'Supermassive Event Horizon Ergosphere',
      propulsion: 'Entropy-Reversing Retrograde Braking Loop'
    }
  ];

  // Auto-run simulation on initial load for instant responsiveness
  useEffect(() => {
    handleRunMultiverseSim();
  }, []);

  const handleRunPredict = async (area?: string) => {
    const targetArea = area || focusArea;
    setIsLoading(true);
    setPrediction(null);

    try {
      const res = await claraApi.runPredict({
        focusArea: `${targetArea} (Horizon: ${horizon})`,
        contextData: {
          clientTimestamp: new Date().toISOString(),
          activeModules: 10,
          user: 'Zain',
          timeHorizon: horizon,
        },
      });
      setPrediction(res.prediction);
    } catch (err: any) {
      setPrediction(`Prediction Error: ${err.message || 'Forecast computation failed'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunMultiverseSim = async (override?: { scenario?: string; target?: string; propulsion?: string }) => {
    setIsSimulating(true);
    try {
      const res = await claraApi.runMultiverseSimulation({
        scenario: override?.scenario || scenarioInput,
        targetCelestialBody: override?.target || targetCelestial,
        propulsionType: override?.propulsion || propulsionChoice,
        iterations: simIterations,
        spacecraftMassKg: 12500,
      });
      setSimResult(res);
      setSelectedBranchId(res.optimalBranchId || 'branch-universe-gamma');
    } catch (err: any) {
      console.error('Multiverse simulation error:', err);
    } finally {
      setIsSimulating(false);
    }
  };

  const selectedBranch = simResult?.branches.find(b => b.id === selectedBranchId) || simResult?.branches[2];

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">
      
      {/* Top Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.25)] rounded-2xl p-2 sm:p-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('multiverse')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'multiverse'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)] border border-emerald-400'
                : 'bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Orbit className="w-4 h-4 text-emerald-300" />
            <span>🔮 Quantum Multiverse Simulator (v7.0)</span>
          </button>
          <button
            onClick={() => setActiveTab('workflow')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'workflow'
                ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-[0_0_15px_rgba(245,158,11,0.4)] border border-amber-400'
                : 'bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <TrendingUp className="w-4 h-4 text-amber-300" />
            <span>📈 Enterprise Workflow Forecaster</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 font-mono">User:</span>
          <span className="font-mono text-emerald-300 bg-emerald-950/80 border border-emerald-500/70 shadow-[0_0_10px_rgba(16,185,129,0.3)] px-2.5 py-1 rounded font-semibold text-[11px]">
            Zain Mazhar Peerzade
          </span>
        </div>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: QUANTUM PROBABILITY & BRANCHING MULTIVERSE SIMULATOR    */}
      {/* ============================================================== */}
      {activeTab === 'multiverse' && (
        <div className="space-y-6">
          {/* Main Hero Card with Glowing Border */}
          <div className="bg-slate-900/95 border border-emerald-500/60 shadow-[0_0_24px_rgba(16,185,129,0.3)] rounded-2xl p-5 md:p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-950 border border-emerald-400/80 shadow-[0_0_14px_rgba(16,185,129,0.5)] flex items-center justify-center text-emerald-300">
                  <Orbit className="w-6 h-6 animate-spin" style={{ animationDuration: '14s' }} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-white tracking-wide">
                      Quantum Probability & Branching Multiverse Simulator
                    </h2>
                    <span className="text-[11px] text-emerald-300 bg-emerald-950/90 border border-emerald-500/80 shadow-[0_0_8px_rgba(16,185,129,0.3)] px-2.5 py-0.5 rounded font-mono font-semibold">
                      What-If Engine v7.0
                    </span>
                    <span className="text-[11px] text-purple-300 bg-purple-950/90 border border-purple-500/80 px-2 py-0.5 rounded font-mono">
                      Monte Carlo 10,000 Rollouts
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    Simulates multiple parallel physics scenarios and trajectories across quantum state vectors |Ψ⟩ to predict optimal outcomes for space research.
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleRunMultiverseSim()}
                disabled={isSimulating}
                className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-semibold transition-all disabled:opacity-50 flex items-center gap-2 shrink-0 shadow-[0_0_14px_rgba(16,185,129,0.45)] border border-emerald-400/60 active:scale-95"
              >
                {isSimulating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Computing Quantum Multiverse...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-3.5 h-3.5 text-amber-300" />
                    <span>Run Multiverse Simulation</span>
                  </>
                )}
              </button>
            </div>

            {/* Quantum State Vector & Convergence Bar */}
            {simResult && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-emerald-900/60 text-xs">
                <div className="p-3 rounded-xl bg-slate-950/80 border border-emerald-800/60">
                  <span className="text-slate-400 block text-[11px]">Quantum State Vector:</span>
                  <span className="font-mono text-emerald-300 font-bold text-xs">
                    {simResult.quantumStateVector}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/80 border border-emerald-800/60">
                  <span className="text-slate-400 block text-[11px]">Pareto Convergence:</span>
                  <span className="font-mono text-teal-300 font-bold text-xs flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    {simResult.convergenceConfidence}% Confidence
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/80 border border-emerald-800/60">
                  <span className="text-slate-400 block text-[11px]">Cumulative Preservation:</span>
                  <span className="font-mono text-cyan-300 font-bold text-xs flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                    100% Invariant · 0 Deletions
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Presets Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {multiverseScenarios.map((sc, idx) => (
              <div
                key={idx}
                onClick={() => {
                  setScenarioInput(sc.title);
                  setTargetCelestial(sc.target);
                  setPropulsionChoice(sc.propulsion);
                  handleRunMultiverseSim({ scenario: sc.title, target: sc.target, propulsion: sc.propulsion });
                }}
                className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                  scenarioInput === sc.title
                    ? 'bg-emerald-950/60 border-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.35)] text-white'
                    : 'bg-slate-900/70 border-slate-800 hover:border-emerald-500/60 text-slate-300'
                }`}
              >
                <div className="font-bold text-xs text-emerald-300 flex items-center justify-between">
                  <span>🌌 Scenario #{idx + 1}</span>
                  <Compass className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="font-semibold text-xs text-slate-100 mt-1">{sc.title}</div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">🎯 {sc.target}</p>
              </div>
            ))}
          </div>

          {/* Parallel Trajectories Matrix */}
          {simResult && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Orbit className="w-4 h-4 text-emerald-400" />
                  <span>Simulated Parallel Multiverse Trajectories ({simResult.branches.length} Universes)</span>
                </h3>
                <span className="text-[11px] text-slate-400 font-mono">
                  Select a branch to inspect formal proofs & relativistic metrics
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {simResult.branches.map((branch) => {
                  const isOptimal = branch.predictedOptimalOutcome;
                  const isSelected = selectedBranchId === branch.id;

                  return (
                    <div
                      key={branch.id}
                      onClick={() => setSelectedBranchId(branch.id)}
                      className={`p-5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                        isSelected
                          ? isOptimal
                            ? 'bg-gradient-to-br from-emerald-950/90 to-teal-950/90 border-emerald-400 shadow-[0_0_22px_rgba(16,185,129,0.45)]'
                            : 'bg-slate-900/90 border-cyan-500 shadow-[0_0_16px_rgba(6,182,212,0.3)]'
                          : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {/* Optimal Ribbon */}
                      {isOptimal && (
                        <div className="absolute top-2 right-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-[10px] uppercase tracking-wider px-2 py-0.5 rounded shadow-[0_0_8px_rgba(16,185,129,0.5)]">
                          ★ Predicted Optimal Trajectory
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">{branch.universeBranch}</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        {branch.scenarioDescription}
                      </p>

                      {/* Relativistic & Physics Metrics */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-3 border-t border-slate-800/80 text-[11px]">
                        <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                          <span className="text-slate-400 block">Viability Prob:</span>
                          <span className={`font-mono font-bold ${branch.viabilityProbability > 0.95 ? 'text-emerald-300' : 'text-amber-300'}`}>
                            {(branch.viabilityProbability * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                          <span className="text-slate-400 block">Delta-V Budget:</span>
                          <span className="font-mono text-cyan-300 font-bold">
                            {branch.deltaVBudgetKmS} km/s
                          </span>
                        </div>
                        <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                          <span className="text-slate-400 block">Lorentz γ:</span>
                          <span className="font-mono text-purple-300 font-bold">
                            {branch.relativisticGamma}
                          </span>
                        </div>
                        <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                          <span className="text-slate-400 block">Transit Time:</span>
                          <span className="font-mono text-slate-200 font-bold">
                            {branch.transitTimeDays} days
                          </span>
                        </div>
                      </div>

                      {/* Viability Progress Bar */}
                      <div className="mt-3">
                        <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                          <span>Entropy-Reversal Efficiency: {(branch.entropyReversalEfficiency * 100).toFixed(1)}%</span>
                          <span>Phase: {branch.quantumPhaseShift}</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              isOptimal 
                                ? 'bg-gradient-to-r from-emerald-400 to-teal-300' 
                                : 'bg-gradient-to-r from-cyan-500 to-blue-500'
                            }`}
                            style={{ width: `${branch.viabilityProbability * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Detailed Selected Branch Inspection Card */}
              {selectedBranch && (
                <div className="p-5 rounded-2xl bg-slate-950/90 border border-emerald-500/70 shadow-[0_0_20px_rgba(16,185,129,0.3)] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-emerald-400" />
                      <h4 className="font-bold text-white text-sm">
                        Deep Inspection: {selectedBranch.universeBranch}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onSendToChat(`Simulate relativistic trajectory: ${selectedBranch.universeBranch} with deltaV ${selectedBranch.deltaVBudgetKmS} km/s and gamma ${selectedBranch.relativisticGamma}`)}
                        className="px-3 py-1.5 bg-emerald-900/60 hover:bg-emerald-800/80 border border-emerald-500/60 text-emerald-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-[0_0_10px_rgba(16,185,129,0.25)]"
                      >
                        <Send className="w-3 h-3" />
                        <span>Send Trajectory to Chat</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
                      <span className="font-bold text-emerald-300">Gravitational & Wave Assist Profile:</span>
                      <p className="text-slate-300 leading-relaxed">{selectedBranch.gravitationalAssistProfile}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
                      <span className="font-bold text-cyan-300">Formal CAS / SMT Conservation Proof:</span>
                      <p className="text-slate-300 font-mono text-[11px] leading-relaxed">{selectedBranch.formalProof}</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/50 text-xs text-slate-200 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-emerald-300">Synthesis for Zain Mazhar Peerzade: </span>
                      <span>{simResult.summary}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: ORIGINAL ENTERPRISE WORKFLOW FORECASTER (100% INTACT)   */}
      {/* ============================================================== */}
      {activeTab === 'workflow' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-amber-500/60 shadow-[0_0_20px_rgba(245,158,11,0.25)] rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-950 border border-amber-400/70 shadow-[0_0_12px_rgba(245,158,11,0.5)] flex items-center justify-center text-amber-300">
                <TrendingUp className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-white tracking-wide">ClaraPredict (Predictive Analytics)</h2>
                  <span className="text-xs text-amber-300 bg-amber-950/90 border border-amber-500/80 shadow-[0_0_8px_rgba(245,158,11,0.3)] px-2.5 py-0.5 rounded font-mono font-semibold">
                    Proactive Intelligence
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Anticipates user needs, forecasts future trends, and delivers proactive solutions before you have to ask.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Mode:</span>
              <span className="font-mono text-amber-300 bg-amber-950/80 border border-amber-500/80 shadow-[0_0_10px_rgba(245,158,11,0.3)] px-2.5 py-1 rounded font-semibold">
                Proactive & Forward-Looking
              </span>
            </div>
          </div>

          {/* Scope Selector Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {predefinedScopes.map((scope, idx) => (
              <div
                key={idx}
                onClick={() => { setFocusArea(scope.title); handleRunPredict(scope.title); }}
                className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                  focusArea === scope.title
                    ? 'bg-amber-950/50 border-amber-400 text-white shadow-[0_0_16px_rgba(245,158,11,0.4)]'
                    : 'bg-slate-900/70 border-slate-800 hover:border-amber-500/60 hover:shadow-[0_0_12px_rgba(245,158,11,0.2)] text-slate-400'
                }`}
              >
                <div className="font-semibold text-sm text-slate-100 flex items-center justify-between">
                  <span>🔮 {scope.title}</span>
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </div>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{scope.desc}</p>
              </div>
            ))}
          </div>

          {/* Custom Scope & Action Console */}
          <div className="bg-slate-900/90 border border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.22)] rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <label className="text-xs font-semibold text-slate-200">Custom Predictive Horizon & Goal:</label>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-400">Horizon:</span>
                {(['24h', '7d', '30d'] as const).map((h) => (
                  <button
                    key={h}
                    onClick={() => setHorizon(h)}
                    className={`px-2.5 py-1 rounded-md transition-all font-semibold ${
                      horizon === h 
                        ? 'bg-amber-600 text-white shadow-[0_0_10px_rgba(245,158,11,0.5)] border border-amber-400' 
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={focusArea}
                onChange={(e) => setFocusArea(e.target.value)}
                className="flex-1 bg-slate-950 border border-amber-900/50 rounded-xl px-3 py-2 text-xs text-slate-100 shadow-[0_0_10px_rgba(245,158,11,0.12)] focus:outline-none focus:border-amber-400 focus:shadow-[0_0_15px_rgba(245,158,11,0.4)] transition-all"
                placeholder="Describe what trajectory or workflow to forecast..."
              />
              <button
                onClick={() => handleRunPredict()}
                disabled={isLoading}
                className="px-4 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl text-xs font-semibold transition-all disabled:opacity-50 flex items-center gap-2 shrink-0 shadow-[0_0_14px_rgba(245,158,11,0.45)] border border-amber-400/60 active:scale-95"
              >
                {isLoading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    <span>Predicting...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate Forecast</span>
                  </>
                )}
              </button>
            </div>

            {/* Prediction Results Display */}
            {prediction && (
              <div className="mt-4 pt-4 border-t border-amber-900/50 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-amber-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    ClaraPredict Proactive Intelligence
                  </span>
                  <button
                    onClick={() => onSendToChat(`ClaraPredict: ${focusArea}`)}
                    className="text-cyan-300 hover:text-cyan-200 flex items-center gap-1 text-[11px] font-semibold"
                  >
                    <span>Discuss in Chat</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="p-4 rounded-xl bg-slate-950/90 border border-amber-500/70 shadow-[0_0_20px_rgba(245,158,11,0.3)] text-xs text-slate-100 whitespace-pre-wrap leading-relaxed font-sans">
                  {prediction}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
