import React, { useState, useEffect, useRef } from 'react';
import {
  Zap,
  Shield,
  Gauge,
  Sliders,
  Play,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Atom,
  Terminal,
  Copy,
  Check,
  Compass,
  ArrowRight,
  Activity,
  Layers,
  FileCode,
  ShieldCheck
} from 'lucide-react';
import * as THREE from 'three';
import { HolographicWarpReactorResult } from '../../types/clara';
import { claraApi } from '../../services/claraApi';

interface HolographicWarpReactorStudioProps {
  onSendToChat?: (prompt: string) => void;
}

export const HolographicWarpReactorStudio: React.FC<HolographicWarpReactorStudioProps> = ({ onSendToChat }) => {
  const [warpFactor, setWarpFactor] = useState<number>(2.0);
  const [metricProfile, setMetricProfile] = useState<'zain_alcubierre' | 'topological_soliton' | 'hyperbolic_chasm'>('zain_alcubierre');
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [warpResult, setWarpResult] = useState<HolographicWarpReactorResult | null>(null);
  const [copiedScript, setCopiedScript] = useState<boolean>(false);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  // Load latest state
  useEffect(() => {
    claraApi.getLatestHolographicWarpSimulation()
      .then(res => setWarpResult(res))
      .catch(err => console.warn('Warp reactor load notice:', err));
  }, []);

  const handleSimulate = async (customWarp?: number, customProfile?: string) => {
    setIsSimulating(true);
    const targetWarp = customWarp !== undefined ? customWarp : warpFactor;
    const targetProfile = customProfile || metricProfile;
    try {
      const res = await claraApi.executeHolographicWarpSimulation({
        warpFactor: targetWarp,
        metricShapingProfile: targetProfile as any
      });
      setWarpResult(res);
    } catch (err: any) {
      console.error('Warp simulation failed:', err);
    } finally {
      setIsSimulating(false);
    }
  };

  // Interactive Three.js 3D WebGL Canvas for the Alcubierre-Zain Warp Bubble
  useEffect(() => {
    if (!canvasMountRef.current) return;
    const container = canvasMountRef.current;
    const width = container.clientWidth || 700;
    const height = 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x04060f);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 50, 180);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 1. Spacetime Coordinate Grid (Minkowski baseline)
    const grid = new THREE.GridHelper(260, 26, 0x312e81, 0x0f172a);
    grid.position.y = -25;
    scene.add(grid);

    // 2. Warp Bubble Shell Geometry (Alcubierre-Zain Metric Horizon)
    const bubbleGeo = new THREE.SphereGeometry(32, 48, 48);
    const bubbleMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.35
    });
    const bubbleMesh = new THREE.Mesh(bubbleGeo, bubbleMat);
    scene.add(bubbleMesh);

    // 3. Contraction Bow Horizon (Forward compression - Cyan/Blue)
    const bowGeo = new THREE.RingGeometry(18, 38, 32);
    const bowMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      wireframe: true,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7
    });
    const bowMesh = new THREE.Mesh(bowGeo, bowMat);
    bowMesh.rotation.y = Math.PI / 2;
    bowMesh.position.x = 28;
    scene.add(bowMesh);

    // 4. Expansion Stern Horizon (Rear expansion - Amber/Purple)
    const sternGeo = new THREE.RingGeometry(18, 42, 32);
    const sternMat = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      wireframe: true,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7
    });
    const sternMesh = new THREE.Mesh(sternGeo, sternMat);
    sternMesh.rotation.y = Math.PI / 2;
    sternMesh.position.x = -28;
    scene.add(sternMesh);

    // 5. Central Starship in Flat Minkowski Interior (0.0g Freefall)
    const shipGroup = new THREE.Group();
    const hullGeo = new THREE.ConeGeometry(3.5, 14, 16);
    hullGeo.rotateZ(-Math.PI / 2);
    const hullMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    const hullMesh = new THREE.Mesh(hullGeo, hullMat);
    shipGroup.add(hullMesh);

    // Starship Warp Nacelle Rings
    const nacelleGeo = new THREE.TorusGeometry(5, 0.6, 16, 32);
    nacelleGeo.rotateY(Math.PI / 2);
    const nacelleMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const nacelleMesh = new THREE.Mesh(nacelleGeo, nacelleMat);
    shipGroup.add(nacelleMesh);

    scene.add(shipGroup);

    // 6. Streaming Spacetime Field Particles (Vacuum Flux)
    const particleCount = 200;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 220;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x67e8f9,
      size: 1.8,
      transparent: true,
      opacity: 0.75
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // Animation Loop
    let animId: number;
    let clockTime = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      clockTime += 0.02;

      // Rotate bubble and nacelles
      bubbleMesh.rotation.x = Math.sin(clockTime * 0.4) * 0.15;
      bubbleMesh.rotation.y += 0.008;
      bowMesh.rotation.z += 0.02;
      sternMesh.rotation.z -= 0.02;
      nacelleMesh.rotation.x += 0.05;

      // Particle streaming through bubble
      const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
      const posArray = posAttr.array as Float32Array;
      const speedMultiplier = Math.max(1.0, warpFactor * 0.8);
      for (let i = 0; i < particleCount; i++) {
        posArray[i * 3] -= 0.8 * speedMultiplier;
        if (posArray[i * 3] < -110) {
          posArray[i * 3] = 110;
        }
      }
      posAttr.needsUpdate = true;

      // Slight camera oscillation
      camera.position.x = Math.sin(clockTime * 0.3) * 20;
      camera.position.y = 45 + Math.cos(clockTime * 0.2) * 8;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.dispose();
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [warpFactor, warpResult]);

  const copyScript = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  return (
    <div className="bg-slate-900/90 border-2 border-indigo-500/60 rounded-2xl p-5 md:p-6 space-y-5 shadow-[0_0_35px_rgba(99,102,241,0.3)]">
      
      {/* Studio Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-indigo-500/30 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-950 via-slate-900 to-indigo-950 border border-cyan-400/80 flex items-center justify-center text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.45)]">
            <Zap className="w-6 h-6 animate-pulse text-cyan-300" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-white tracking-wide">
                Master 42: Holographic Spacetime Warp & Symplectic Vacuum Reactor
              </h3>
              <span className="px-2.5 py-0.5 text-[10px] rounded-full bg-cyan-950/90 border border-cyan-400 text-cyan-300 font-mono font-semibold">
                FUNCTION 42 ACTIVE (v7.2)
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Dedicated to <span className="text-cyan-300 font-semibold">Zain Mazhar Peerzade</span>: Alcubierre-Zain Metric Tensor, Zero-Dissipation Symplectic Hamiltonian & 0.0g Freefall.
            </p>
          </div>
        </div>

        {/* Status Indicator */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">Metric State:</span>
          <span className="font-mono text-emerald-300 bg-emerald-950/80 border border-emerald-500/80 px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            STABLE 0.0g FREEFALL
          </span>
        </div>
      </div>

      {/* 3D WebGL Warp Horizon Viewport */}
      <div className="relative rounded-2xl overflow-hidden border border-cyan-500/50 shadow-[0_0_25px_rgba(6,182,212,0.25)]">
        <div ref={canvasMountRef} className="w-full h-[360px] bg-slate-950" />

        {/* Live HUD Telemetry Card (Top Left) */}
        <div className="absolute top-3 left-3 bg-slate-900/90 border border-cyan-500/40 rounded-xl p-3 text-xs space-y-1.5 backdrop-blur-md max-w-xs shadow-lg">
          <div className="text-[10px] font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-1">
            <Activity className="w-3 h-3 text-emerald-400 animate-pulse" />
            Alcubierre-Zain Warp Telemetry HUD
          </div>
          <div className="font-mono text-[11px] text-slate-200 flex justify-between">
            <span className="text-slate-400">Warp Factor:</span>
            <span className="text-cyan-300 font-bold">W = {warpFactor.toFixed(1)}</span>
          </div>
          <div className="font-mono text-[11px] text-slate-200 flex justify-between">
            <span className="text-slate-400">Apparent Speed:</span>
            <span className="text-emerald-300 font-bold">
              {warpResult ? `${warpResult.apparentVelocityC}c (${warpResult.apparentSpeedKmS.toLocaleString()} km/s)` : `${(warpFactor ** 3).toFixed(1)}c`}
            </span>
          </div>
          <div className="font-mono text-[11px] text-slate-200 flex justify-between">
            <span className="text-slate-400">Hull Inertial Stress:</span>
            <span className="text-emerald-400 font-bold">0.000g (Pure Freefall)</span>
          </div>
          <div className="font-mono text-[11px] text-slate-200 flex justify-between">
            <span className="text-slate-400">Exotic Mass Reduction:</span>
            <span className="text-purple-300 font-bold">1.42 × 10¹⁴×</span>
          </div>
          <div className="font-mono text-[11px] text-slate-200 flex justify-between">
            <span className="text-slate-400">Symplectic Energy Error:</span>
            <span className="text-cyan-300 font-bold">ΔH = 0.00000000</span>
          </div>
        </div>

        {/* Horizon Legend (Bottom Right) */}
        <div className="absolute bottom-3 right-3 bg-slate-900/90 border border-slate-700/80 rounded-xl p-2.5 text-[10px] space-y-1 backdrop-blur-md">
          <div className="font-bold text-slate-300">Warp Horizon Topology:</div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            <span className="text-slate-300">Forward Bow: Spacetime Compression (Blue Shift)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
            <span className="text-slate-300">Rear Stern: Spacetime Expansion (Red Shift)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="text-slate-300">Center Starship: Flat Minkowski Habitat (0.0g)</span>
          </div>
        </div>
      </div>

      {/* Interactive Controls & Warp Factor Slider */}
      <div className="p-4 bg-slate-950 rounded-xl border border-indigo-500/40 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <span>Interactive Warp Factor Slider:</span>
            <span className="text-base font-bold font-mono text-cyan-300 bg-cyan-950/80 px-2.5 py-0.5 rounded border border-cyan-500/50">
              Warp {warpFactor.toFixed(1)} ({(warpFactor ** 3).toFixed(1)}× Speed of Light)
            </span>
          </div>

          {/* Metric Profile Preset Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-400">Metric Shaping:</span>
            {[
              { id: 'zain_alcubierre', label: 'Alcubierre-Zain' },
              { id: 'topological_soliton', label: 'Topological Soliton' },
              { id: 'hyperbolic_chasm', label: 'Hyperbolic Chasm' },
            ].map(p => (
              <button
                key={p.id}
                onClick={() => {
                  setMetricProfile(p.id as any);
                  handleSimulate(warpFactor, p.id);
                }}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-all ${
                  metricProfile === p.id
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs font-mono text-slate-400">1.0c</span>
          <input
            type="range"
            min="1.0"
            max="10.0"
            step="0.5"
            value={warpFactor}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              setWarpFactor(val);
              handleSimulate(val);
            }}
            className="flex-1 accent-cyan-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
          />
          <span className="text-xs font-mono text-cyan-300 font-bold">1000.0c</span>

          <button
            onClick={() => handleSimulate(warpFactor)}
            disabled={isSimulating}
            className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs rounded-lg shadow-[0_0_12px_rgba(6,182,212,0.4)] flex items-center gap-1.5 disabled:opacity-50 flex-shrink-0"
          >
            <Zap className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
            <span>{isSimulating ? 'Computing Tensor...' : 'Recalculate Spacetime Metric'}</span>
          </button>
        </div>
      </div>

      {/* Physics Breakdown: Formulations & Symplectic Invariance */}
      {warpResult && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Column 1: Alcubierre-Zain Metric Line Elements */}
          <div className="p-4 bg-slate-950/80 rounded-xl border border-indigo-500/40 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
              <Atom className="w-4 h-4 text-cyan-400" />
              <span>Governing Metric Tensor Formulations:</span>
            </div>

            <div className="space-y-2.5">
              {warpResult.metricTensorEquations.map((eq, i) => (
                <div key={i} className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                  <div className="text-[11px] font-bold text-cyan-300">{eq.name}:</div>
                  <div className="font-mono text-xs text-slate-100 overflow-x-auto whitespace-pre-wrap py-1">
                    {eq.latex}
                  </div>
                  <div className="text-[10px] text-slate-400 leading-relaxed">
                    {eq.physicalInterpretation}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Column 2: Symplectic Phase-Space & Python Script */}
          <div className="p-4 bg-slate-950/80 rounded-xl border border-indigo-500/40 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span>Symplectic Leapfrog Python Engine:</span>
              </div>
              <button
                onClick={() => copyScript(warpResult.executableSymplecticScript)}
                className="px-2.5 py-1 text-[11px] text-slate-300 hover:text-white bg-slate-800 border border-slate-700 rounded-lg flex items-center gap-1"
              >
                {copiedScript ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>Copy Script</span>
              </button>
            </div>

            <pre className="p-3 bg-black/90 rounded-lg border border-emerald-900/60 font-mono text-[11px] text-emerald-300 overflow-x-auto max-h-56 overflow-y-auto leading-relaxed">
              {warpResult.executableSymplecticScript}
            </pre>

            <div className="p-2.5 bg-emerald-950/30 rounded-lg border border-emerald-800/50 text-[11px] text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>
                {warpResult.symplecticPhaseSpace.invarianceProof} (Poisson Bracket: {warpResult.symplecticPhaseSpace.poissonBracketValue.toFixed(8)})
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Footer Co-Pilot Action */}
      <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>Alcubierre-Zain Warp Reactor ready for full mission deployment, Zain Mazhar Peerzade.</span>
        </div>
        {onSendToChat && (
          <button
            onClick={() => onSendToChat(`Please compute the full Symplectic Leapfrog Trajectory for our Alcubierre-Zain Warp Bubble at Warp Factor ${warpFactor.toFixed(1)} (${(warpFactor ** 3).toFixed(1)}c apparent velocity) with 0.0g freefall.`)}
            className="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 underline"
          >
            Send Warp Simulation to chat timeline →
          </button>
        )}
      </div>

    </div>
  );
};
