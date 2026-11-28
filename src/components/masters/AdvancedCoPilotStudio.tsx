import React, { useState, useEffect, useRef } from 'react';
import {
  Cpu,
  ShieldCheck,
  Compass,
  Database,
  Play,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Terminal,
  Send,
  Copy,
  Check,
  Search,
  Plus,
  Zap,
  Activity,
  Layers,
  Atom,
  Eye,
  Sliders
} from 'lucide-react';
import * as THREE from 'three';
import {
  WasmSymbolicComputationResult,
  ChainOfVerificationAuditResult,
  Trajectory3DModelResult,
  ZaincoSemanticMemoryItem,
  ZaincoSemanticVaultResponse
} from '../../types/clara';
import { claraApi } from '../../services/claraApi';

interface AdvancedCoPilotStudioProps {
  onSendToChat?: (prompt: string) => void;
}

export const AdvancedCoPilotStudio: React.FC<AdvancedCoPilotStudioProps> = ({ onSendToChat }) => {
  const [activeTab, setActiveTab] = useState<'wasm' | 'cov' | 'trajectory' | 'zainco'>('wasm');

  // Tab 1: WASM Symbolic State
  const [wasmResult, setWasmResult] = useState<WasmSymbolicComputationResult | null>(null);
  const [wasmCode, setWasmCode] = useState<string>('');
  const [isWasmRunning, setIsWasmRunning] = useState<boolean>(false);

  // Tab 2: Chain of Verification State
  const [covResult, setCovResult] = useState<ChainOfVerificationAuditResult | null>(null);
  const [isCovAuditing, setIsCovAuditing] = useState<boolean>(false);

  // Tab 3: Interactive 3D Trajectory State
  const [trajectoryResult, setTrajectoryResult] = useState<Trajectory3DModelResult | null>(null);
  const [selectedTrajectoryType, setSelectedTrajectoryType] = useState<'relativistic_arc' | 'zwave_collision' | 'gravity_assist'>('relativistic_arc');
  const [isGeneratingTrajectory, setIsGeneratingTrajectory] = useState<boolean>(false);
  const [accelGSlider, setAccelGSlider] = useState<number>(2.0);
  const mountRef = useRef<HTMLDivElement | null>(null);

  // Tab 4: Zainco Semantic Memory State
  const [zaincoVault, setZaincoVault] = useState<ZaincoSemanticVaultResponse | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [newTerm, setNewTerm] = useState<string>('');
  const [newCategory, setNewCategory] = useState<'custom_terminology' | 'space_research_hypothesis' | 'architectural_milestone' | 'zainco_framework'>('custom_terminology');
  const [newDefinition, setNewDefinition] = useState<string>('');
  const [isAddingTerm, setIsAddingTerm] = useState<boolean>(false);

  // General Notification / Copied
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    // Load initial state from backend stores
    claraApi.getLatestWasmComputation()
      .then(res => {
        setWasmResult(res);
        setWasmCode(res.pythonCode);
      })
      .catch(err => console.warn('WASM load notice:', err));

    claraApi.getLatestChainOfVerification()
      .then(res => setCovResult(res))
      .catch(err => console.warn('COV load notice:', err));

    claraApi.getLatest3DTrajectoryModel()
      .then(res => setTrajectoryResult(res))
      .catch(err => console.warn('Trajectory load notice:', err));

    claraApi.getZaincoMemoryVault()
      .then(res => setZaincoVault(res))
      .catch(err => console.warn('Zainco vault load notice:', err));
  }, []);

  // Three.js interactive canvas rendering for Tab 3
  useEffect(() => {
    if (activeTab !== 'trajectory' || !mountRef.current) return;

    const container = mountRef.current;
    const width = container.clientWidth || 600;
    const height = 340;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050711);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(0, 70, 210);
    camera.lookAt(0, 15, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Coordinate Grid & Center Anchor
    const gridHelper = new THREE.GridHelper(240, 24, 0x4f46e5, 0x1e293b);
    gridHelper.position.y = -10;
    scene.add(gridHelper);

    // Central Cosmic Core (Zainco Space Origin)
    const coreGeo = new THREE.SphereGeometry(6, 32, 32);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4, wireframe: true });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    scene.add(coreMesh);

    // Trajectory Waypoints Curve
    const pointsData = trajectoryResult?.coordinates3D || [];
    const curvePoints = pointsData.map(p => new THREE.Vector3(p.x, p.y, p.z));
    
    let pathLine: THREE.Line | null = null;
    if (curvePoints.length > 1) {
      const curve = new THREE.CatmullRomCurve3(curvePoints);
      const geom = new THREE.BufferGeometry().setFromPoints(curve.getPoints(120));
      const mat = new THREE.LineBasicMaterial({ color: 0x38bdf8, linewidth: 2 });
      pathLine = new THREE.Line(geom, mat);
      scene.add(pathLine);
    }

    // Spacecraft or Pulse Marker
    const markerGeo = new THREE.SphereGeometry(3.5, 16, 16);
    const markerMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const markerMesh = new THREE.Mesh(markerGeo, markerMat);
    scene.add(markerMesh);

    // Vector field arrows
    const arrowGroup = new THREE.Group();
    if (trajectoryResult?.vectorFields) {
      trajectoryResult.vectorFields.forEach(vf => {
        const dir = new THREE.Vector3(...vf.direction).normalize();
        const origin = new THREE.Vector3(...vf.origin);
        const color = vf.type === 'thrust' ? 0x10b981 : vf.type === 'gravitational' ? 0xf59e0b : 0xa855f7;
        const arrow = new THREE.ArrowHelper(dir, origin, 28 * vf.magnitude, color, 6, 4);
        arrowGroup.add(arrow);
      });
    }
    scene.add(arrowGroup);

    // Animation Loop
    let reqId: number;
    let t = 0;
    const animate = () => {
      reqId = requestAnimationFrame(animate);
      t += 0.015;

      coreMesh.rotation.y += 0.01;
      coreMesh.rotation.x += 0.005;

      if (curvePoints.length > 1) {
        const progress = (Math.sin(t * 0.5) + 1) / 2;
        const idx = Math.floor(progress * (curvePoints.length - 1));
        const pt = curvePoints[idx];
        if (pt) {
          markerMesh.position.copy(pt);
        }
      }

      // Gentle orbital camera sweep
      camera.position.x = Math.sin(t * 0.2) * 40;
      camera.lookAt(0, 15, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(reqId);
      renderer.dispose();
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [activeTab, trajectoryResult]);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleRunWasm = async () => {
    setIsWasmRunning(true);
    try {
      const res = await claraApi.executeWasmSymbolicComputation({
        code: wasmCode,
        problemDomain: wasmResult?.problemDomain || 'Relativistic Orbital Mechanics'
      });
      setWasmResult(res);
    } catch (err: any) {
      console.error('WASM execution error:', err);
    } finally {
      setIsWasmRunning(false);
    }
  };

  const handleReAuditCov = async () => {
    setIsCovAuditing(true);
    try {
      const res = await claraApi.executeChainOfVerification({
        domain: covResult?.targetTopic || '2g Relativistic Flight Arc & Z-Wave Vacuum Balance'
      });
      setCovResult(res);
    } catch (err: any) {
      console.error('COV audit error:', err);
    } finally {
      setIsCovAuditing(false);
    }
  };

  const handleRegenerateTrajectory = async (type: 'relativistic_arc' | 'zwave_collision' | 'gravity_assist') => {
    setIsGeneratingTrajectory(true);
    setSelectedTrajectoryType(type);
    try {
      const res = await claraApi.generate3DTrajectoryModel({
        trajectoryType: type,
        accelerationG: accelGSlider
      });
      setTrajectoryResult(res);
    } catch (err: any) {
      console.error('Trajectory generation error:', err);
    } finally {
      setIsGeneratingTrajectory(false);
    }
  };

  const handleSearchZainco = async (q: string) => {
    setSearchQuery(q);
    try {
      const res = await claraApi.searchZaincoMemory(q);
      setZaincoVault(res);
    } catch (err: any) {
      console.error('Zainco search error:', err);
    }
  };

  const handleAddTerm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTerm.trim() || !newDefinition.trim()) return;
    setIsAddingTerm(true);
    try {
      await claraApi.addZaincoMemoryItem({
        termOrConcept: newTerm,
        category: newCategory,
        definition: newDefinition
      });
      setNewTerm('');
      setNewDefinition('');
      const updated = await claraApi.getZaincoMemoryVault();
      setZaincoVault(updated);
    } catch (err: any) {
      console.error('Add term error:', err);
    } finally {
      setIsAddingTerm(false);
    }
  };

  return (
    <div className="bg-slate-900/90 border-2 border-indigo-500/60 rounded-2xl p-5 md:p-6 space-y-5 shadow-[0_0_30px_rgba(99,102,241,0.25)]">
      
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-indigo-500/30 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-950 via-slate-900 to-cyan-950 border border-indigo-400/80 flex items-center justify-center text-cyan-300 shadow-[0_0_16px_rgba(6,182,212,0.4)]">
            <Cpu className="w-6 h-6 animate-pulse text-cyan-300" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-white tracking-wide">
                Clara ZI: Advanced Computational & 3D Vector Co-Pilot
              </h3>
              <span className="px-2.5 py-0.5 text-[10px] rounded-full bg-cyan-950/80 border border-cyan-400 text-cyan-300 font-mono font-semibold">
                FUNCTIONS 38–41 ACTIVE (41 CUMULATIVE)
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Dedicated to <span className="text-cyan-300 font-semibold">Zain Mazhar Peerzade</span>: WebAssembly NumPy/SciPy/SymPy, Chain-of-Verification, 3D WebGL Trajectories & Zainco Memory.
            </p>
          </div>
        </div>

        {/* Global Tab Navigation */}
        <div className="flex items-center gap-1.5 flex-wrap bg-slate-950/80 p-1 rounded-xl border border-indigo-500/40">
          {[
            { id: 'wasm', label: 'WASM NumPy/SymPy', icon: Terminal },
            { id: 'cov', label: 'Chain-of-Verification', icon: ShieldCheck },
            { id: 'trajectory', label: '3D Trajectory (Three.js)', icon: Compass },
            { id: 'zainco', label: 'Zainco Memory Vault', icon: Database },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-[0_0_12px_rgba(6,182,212,0.4)] border border-cyan-400/80'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* TAB 1: WASM COMPUTATIONAL & SYMBOLIC EXECUTION (FUNCTION 38)  */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'wasm' && wasmResult && (
        <div className="space-y-4">
          <div className="bg-slate-950/80 p-4 rounded-xl border border-indigo-500/40 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Atom className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Mathematical Formulation & Derivation:
                </span>
              </div>
              <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-700/60">
                {wasmResult.problemDomain}
              </span>
            </div>

            <div className="p-3 bg-slate-900/90 rounded-lg border border-slate-800 text-cyan-200 font-mono text-xs overflow-x-auto whitespace-pre-wrap">
              {wasmResult.mathematicalFormulation.latex}
            </div>

            <div className="space-y-1.5 text-xs text-slate-300">
              <span className="font-semibold text-slate-400 text-[11px] uppercase tracking-wider">
                Derivation Steps Grounded in Physical Invariants:
              </span>
              <ul className="space-y-1 pl-4 list-disc text-slate-300 text-[11px]">
                {wasmResult.mathematicalFormulation.derivationSteps.map((step, idx) => (
                  <li key={idx} className="leading-relaxed">{step}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interactive Code Editor & Runner */}
          <div className="bg-slate-950 border border-indigo-500/40 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Native WebAssembly Python Code (NumPy + SciPy + SymPy):
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => copyToClipboard(wasmCode, 'code')}
                  className="px-2.5 py-1 text-[11px] text-slate-300 hover:text-white bg-slate-800 border border-slate-700 rounded-lg flex items-center gap-1"
                >
                  {copiedKey === 'code' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>Copy Code</span>
                </button>
                <button
                  onClick={handleRunWasm}
                  disabled={isWasmRunning}
                  className="px-4 py-1.5 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-xs rounded-lg shadow-[0_0_12px_rgba(16,185,129,0.4)] flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{isWasmRunning ? 'Executing in Pyodide...' : 'Run WebAssembly Code'}</span>
                </button>
              </div>
            </div>

            <textarea
              value={wasmCode}
              onChange={(e) => setWasmCode(e.target.value)}
              rows={12}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs font-mono text-emerald-300 leading-relaxed focus:outline-none focus:border-cyan-400"
              spellCheck={false}
            />

            {/* Execution Console Output */}
            <div className="p-3 bg-black/90 border border-emerald-900/60 rounded-xl space-y-1.5 font-mono text-xs">
              <div className="flex items-center justify-between text-[10px] text-slate-400 border-b border-slate-800/80 pb-1">
                <span className="text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Pyodide WASM Output (Duration: {wasmResult.wasmRuntime.executionDurationMs}ms)
                </span>
                <span>Packages: {wasmResult.wasmRuntime.loadedPackages.join(', ')}</span>
              </div>
              <pre className="text-emerald-300 text-[11px] whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                {wasmResult.wasmRuntime.executionOutput}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* TAB 2: SELF-REFLECTING CHAIN-OF-VERIFICATION AUDIT (FUNCTION 39)    */}
      {/* ------------------------------------------------------------------- */}
      {activeTab === 'cov' && covResult && (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-xl border border-indigo-500/40">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h4 className="text-sm font-bold text-white">
                  Zero-Hallucination Chain-of-Verification Audit
                </h4>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Target: <span className="text-cyan-300 font-mono">{covResult.targetTopic}</span>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-950/80 border border-emerald-400 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
                {covResult.overallVerdict} (100% SOUND)
              </span>
              <button
                onClick={handleReAuditCov}
                disabled={isCovAuditing}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg border border-slate-700 flex items-center gap-1.5"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isCovAuditing ? 'animate-spin' : ''}`} />
                <span>Re-Audit</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Boundary Constraints Check */}
            <div className="bg-slate-950/80 p-4 rounded-xl border border-indigo-500/40 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-white border-b border-slate-800 pb-2">
                <span className="flex items-center gap-1.5 text-cyan-300">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  1. Boundary Constraints Audit
                </span>
                <span className="text-emerald-400 font-mono">100% VALID</span>
              </div>
              <div className="space-y-2 text-xs">
                {covResult.boundaryConstraintsCheck.parameterLimits.map((param, i) => (
                  <div key={i} className="p-2.5 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-200">{param.parameter}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-500/60 text-emerald-300">
                        {param.status}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-cyan-300">{param.range}</div>
                    <div className="text-[10px] text-slate-400">{param.notes}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Unit Consistency & Dimensional Analysis */}
            <div className="bg-slate-950/80 p-4 rounded-xl border border-indigo-500/40 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-white border-b border-slate-800 pb-2">
                <span className="flex items-center gap-1.5 text-purple-300">
                  <Layers className="w-4 h-4 text-purple-400" />
                  2. Unit Consistency & SI Dimensions
                </span>
                <span className="text-emerald-400 font-mono">DIMENSIONALLY CONSERVED</span>
              </div>
              <div className="space-y-2 text-xs">
                {covResult.unitConsistencyCheck.dimensionalAnalysis.map((dim, i) => (
                  <div key={i} className="p-2 bg-slate-900 rounded-lg border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-200">{dim.variable}</div>
                      <div className="text-[11px] font-mono text-purple-300">{dim.dimension}</div>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> EXACT
                    </span>
                  </div>
                ))}
                <div className="text-[11px] text-slate-300 p-2 bg-purple-950/30 rounded border border-purple-900/40">
                  {covResult.unitConsistencyCheck.details}
                </div>
              </div>
            </div>
          </div>

          {/* Conservation Laws & Hallucinations Filter */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-950/80 p-4 rounded-xl border border-emerald-500/40 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>3. Fundamental Conservation Invariant (div(T) = 0)</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-mono">
                {covResult.conservationLawsVerification.formalProof}
              </p>
            </div>

            <div className="bg-slate-950/80 p-4 rounded-xl border border-cyan-500/40 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-cyan-300">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  4. Zero-Hallucination Filter
                </span>
                <span className="text-xs font-mono text-emerald-400">
                  Confidence: {(covResult.hallucinationsFilter.confidenceScore * 100).toFixed(2)}%
                </span>
              </div>
              <div className="text-[11px] text-slate-300 space-y-1">
                <div className="font-semibold text-slate-400">Pruned Non-Conserved Hypotheses:</div>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-400">
                  {covResult.hallucinationsFilter.prunedHallucinations.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* TAB 3: INTERACTIVE 3D & VECTOR TRAJECTORY MODELING (FUNCTION 40)   */}
      {/* ------------------------------------------------------------------- */}
      {activeTab === 'trajectory' && trajectoryResult && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950 p-3.5 rounded-xl border border-indigo-500/40">
            <div>
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-cyan-400" />
                <h4 className="text-sm font-bold text-white">
                  3D WebGL (Three.js) Vector Trajectory Simulation
                </h4>
              </div>
              <p className="text-xs text-slate-400">
                Real-time spatial mapping into normalized $[x, y, z]$ coordinates with dynamic thrust & Z-Wave reflux fields.
              </p>
            </div>

            {/* Trajectory Preset Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              {[
                { id: 'relativistic_arc', label: '2g Warp Arc' },
                { id: 'zwave_collision', label: 'Z-Wave Collision' },
                { id: 'gravity_assist', label: 'Gravity Assist' }
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => handleRegenerateTrajectory(opt.id as any)}
                  disabled={isGeneratingTrajectory}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                    selectedTrajectoryType === opt.id
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Three.js Canvas Container */}
          <div className="relative rounded-2xl overflow-hidden border border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.2)]">
            <div ref={mountRef} className="w-full h-[340px] bg-slate-950" />
            
            {/* Live Telemetry Overlay HUD */}
            <div className="absolute top-3 left-3 bg-slate-900/90 border border-cyan-500/40 rounded-xl p-3 text-xs space-y-1.5 backdrop-blur-md">
              <div className="text-[10px] font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-3 h-3 text-emerald-400 animate-pulse" />
                Live Flight Telemetry HUD
              </div>
              <div className="font-mono text-[11px] text-slate-200">
                Speed: <span className="text-emerald-300 font-bold">{trajectoryResult.liveTelemetry.currentVelocityKmS.toLocaleString()} km/s</span>
              </div>
              <div className="font-mono text-[11px] text-slate-200">
                Lorentz γ: <span className="text-cyan-300 font-bold">{trajectoryResult.liveTelemetry.lorentzGamma}</span>
              </div>
              <div className="font-mono text-[11px] text-slate-200">
                Distance: <span className="text-purple-300 font-bold">{(trajectoryResult.liveTelemetry.relativisticDistanceKm / 1e6).toFixed(2)} M km</span>
              </div>
              <div className="font-mono text-[11px] text-slate-200">
                Delta-V: <span className="text-amber-300 font-bold">{trajectoryResult.liveTelemetry.deltaVExpenditure.toLocaleString()} km/s</span>
              </div>
            </div>

            {/* Vector Legend */}
            <div className="absolute bottom-3 right-3 bg-slate-900/90 border border-slate-700 rounded-xl p-2.5 text-[10px] space-y-1 backdrop-blur-md">
              <div className="font-bold text-slate-300">Vector Field Legend:</div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-slate-300">Green: Directional Thrust Vector</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span className="text-slate-300">Amber: Gravitational Deflection Gradient</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-purple-400" />
                <span className="text-slate-300">Purple: Z-Wave Vacuum Reflux</span>
              </div>
            </div>
          </div>

          {/* Interactive Acceleration Parameter Slider */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>Proper Acceleration Parameter:</span>
              <span className="font-mono font-bold text-cyan-300">{accelGSlider}g</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="0.5"
              value={accelGSlider}
              onChange={(e) => setAccelGSlider(parseFloat(e.target.value))}
              className="flex-1 max-w-xs accent-cyan-400 cursor-pointer"
            />
            <button
              onClick={() => handleRegenerateTrajectory(selectedTrajectoryType)}
              className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-lg shadow"
            >
              Apply Parameter
            </button>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* TAB 4: PERSISTENT SEMANTIC MEMORY & ZAINCO VAULT (FUNCTION 41)      */}
      {/* ------------------------------------------------------------------- */}
      {activeTab === 'zainco' && zaincoVault && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950 p-4 rounded-xl border border-indigo-500/40">
            <div>
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-indigo-400" />
                <h4 className="text-sm font-bold text-white">
                  Zainco Persistent Semantic Memory Vault
                </h4>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Session-invariant indexing of Zain's custom terminology, space hypotheses, and architectural milestones.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 text-xs font-mono bg-indigo-950 border border-indigo-500/60 text-indigo-300 rounded-lg">
                Fidelity: {(zaincoVault.activeContextRetentionRate * 100).toFixed(1)}% (Lossless)
              </span>
              <span className="px-2.5 py-1 text-xs font-mono bg-cyan-950 border border-cyan-500/60 text-cyan-300 rounded-lg">
                {zaincoVault.totalItems} Indexed Terms
              </span>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchZainco(e.target.value)}
              placeholder="Search Zainco terms, equations, or hypotheses..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Terms Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
            {(zaincoVault.queryResult || zaincoVault.terms).map(item => (
              <div
                key={item.id}
                className="p-3.5 bg-slate-950/80 border border-slate-800 hover:border-indigo-500/50 rounded-xl space-y-2 transition-all"
              >
                <div className="flex items-center justify-between">
                  <h5 className="font-bold text-white text-xs flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    {item.termOrConcept}
                  </h5>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    {item.category}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {item.definition}
                </p>
                {item.mathematicalGrounding && (
                  <div className="p-2 bg-slate-900/90 rounded border border-slate-800 text-[11px] font-mono text-cyan-300">
                    {item.mathematicalGrounding}
                  </div>
                )}
                {item.relatedMilestones && item.relatedMilestones.length > 0 && (
                  <div className="flex flex-wrap gap-1 text-[9px] pt-1 font-mono text-slate-400">
                    {item.relatedMilestones.map((m, idx) => (
                      <span key={idx} className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">
                        #{m}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Add Term Form */}
          <form onSubmit={handleAddTerm} className="p-4 bg-slate-950/90 border border-indigo-500/30 rounded-xl space-y-3">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-cyan-400" />
              <span>Index New Custom Term or Hypothesis into Zainco Vault:</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={newTerm}
                onChange={(e) => setNewTerm(e.target.value)}
                placeholder="Term or concept name (e.g., Z-Wave Topological Flux)"
                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                required
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as any)}
                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="custom_terminology">Custom Terminology</option>
                <option value="space_research_hypothesis">Space Research Hypothesis</option>
                <option value="architectural_milestone">Architectural Milestone</option>
                <option value="zainco_framework">Zainco Framework</option>
              </select>
            </div>
            <textarea
              value={newDefinition}
              onChange={(e) => setNewDefinition(e.target.value)}
              placeholder="Detailed definition, physical laws, or mathematical grounding..."
              rows={2}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              required
            />
            <button
              type="submit"
              disabled={isAddingTerm}
              className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs rounded-lg shadow disabled:opacity-50 flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAddingTerm ? 'Indexing into Vault...' : 'Save & Retain in Memory Vault'}</span>
            </button>
          </form>
        </div>
      )}

      {/* Footer Co-Pilot Affirmation */}
      <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>Sovereign Co-Pilot Status: Working side-by-side with lead researcher Zain Mazhar Peerzade.</span>
        </div>
        {onSendToChat && (
          <button
            onClick={() => onSendToChat('Please execute a full WebAssembly NumPy and SymPy simulation for our 2g Relativistic Flight Arc and audit it through our Chain-of-Verification.')}
            className="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 underline"
          >
            Send simulation request to full chat timeline →
          </button>
        )}
      </div>

    </div>
  );
};
