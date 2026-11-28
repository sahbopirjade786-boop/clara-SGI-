import React, { useState, useEffect, useRef } from 'react';
import {
  Compass,
  Clock,
  Rocket,
  Sparkles,
  Copy,
  Check,
  Radio,
  Zap,
  Globe,
  ArrowRight,
  Sliders,
} from 'lucide-react';
import * as THREE from 'three';
import { ClaraAetherMissionResult } from '../../types/clara';
import { claraApi } from '../../services/claraApi';

interface ClaraAetherStudioProps {
  onSendToChat?: (prompt: string) => void;
  initialMission?: ClaraAetherMissionResult;
}

const DESTINATION_PRESETS = [
  { id: 'moon', label: 'Moon (Luna)', ly: 0.00000004063 },
  { id: 'mars', label: 'Mars Station', ly: 0.0000238 },
  { id: 'europa', label: 'Europa Base', ly: 0.0000825 },
  { id: 'proxima', label: 'Proxima Centauri b', ly: 4.2465 },
  { id: 'trappist', label: 'TRAPPIST-1e', ly: 40.66 },
  { id: 'sagittarius', label: 'Sagittarius A*', ly: 26670 },
];

export const ClaraAetherStudio: React.FC<ClaraAetherStudioProps> = ({ onSendToChat, initialMission }) => {
  const [destinationId, setDestinationId] = useState<string>('proxima');
  const [customLy, setCustomLy] = useState<number>(initialMission?.distanceLightYears || 4.2465);
  const [propulsionMode, setPropulsionMode] = useState<
    'relativistic_1g' | 'relativistic_2g' | 'z_wave_recycling_drive' | 'alcubierre_zain_warp'
  >((initialMission?.propulsionMode as any) || 'z_wave_recycling_drive');
  const [properAccelG, setProperAccelG] = useState<number>(initialMission?.properAccelG ?? 2.5);
  const [warpFactor, setWarpFactor] = useState<number>(3.0);
  const [mission, setMission] = useState<ClaraAetherMissionResult | null>(initialMission || null);
  const [isComputing, setIsComputing] = useState(false);
  const [copiedPy, setCopiedPy] = useState(false);

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, yaw: 0.35, pitch: 0.28 });

  useEffect(() => {
    if (initialMission) {
      setMission(initialMission);
      setCustomLy(initialMission.distanceLightYears);
      return;
    }
    claraApi
      .getLatestClaraAetherNavigation()
      .then((res) => setMission(res))
      .catch((err) => console.warn('ClaraAether load notice:', err));
  }, [initialMission]);

  const runNavigation = async (overrides?: Partial<{
    destinationId: string;
    distanceLightYears: number;
    propulsionMode: 'relativistic_1g' | 'relativistic_2g' | 'z_wave_recycling_drive' | 'alcubierre_zain_warp';
    properAccelG: number;
    warpFactor: number;
  }>) => {
    setIsComputing(true);
    try {
      const targetDestId = overrides?.destinationId ?? destinationId;
      const targetLy = overrides?.distanceLightYears ?? customLy;
      const targetMode = overrides?.propulsionMode ?? propulsionMode;
      const targetG = overrides?.properAccelG ?? properAccelG;
      const targetWarp = overrides?.warpFactor ?? warpFactor;

      const res = await claraApi.executeClaraAetherNavigation({
        destinationId: targetDestId === 'custom' ? undefined : targetDestId,
        destinationName: targetDestId === 'custom' ? `Custom Deep-Space Sector (${targetLy} ly)` : undefined,
        distanceLightYears: targetLy,
        propulsionMode: targetMode,
        properAccelG: targetG,
        warpFactor: targetWarp,
      });
      setMission(res);
    } catch (err) {
      console.error('ClaraAether compute error:', err);
    } finally {
      setIsComputing(false);
    }
  };

  useEffect(() => {
    if (!canvasMountRef.current || !mission) return;
    const container = canvasMountRef.current;
    const width = container.clientWidth || 720;
    const height = 340;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030712);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 1000);

    const renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const disposables: Array<{ dispose: () => void }> = [];

    scene.add(new THREE.AmbientLight(0x94a3b8, 0.9));
    const keyLight = new THREE.PointLight(0x38bdf8, 2.2, 320);
    keyLight.position.set(0, 40, 60);
    scene.add(keyLight);

    // Spacetime Grid
    const grid = new THREE.GridHelper(200, 24, 0x1e3a8a, 0x0f172a);
    grid.position.y = -18;
    scene.add(grid);

    // Starfield
    const starCount = 260;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 320;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 180;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 260;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xe0f2fe, size: 1.3, transparent: true, opacity: 0.75 });
    disposables.push(starGeo, starMat);
    scene.add(new THREE.Points(starGeo, starMat));

    // Origin Earth Sphere + Halo
    const earthGeo = new THREE.SphereGeometry(5.5, 24, 24);
    const earthMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.45, roughness: 0.4 });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthMesh.position.set(-65, 0, 0);
    disposables.push(earthGeo, earthMat);
    scene.add(earthMesh);

    // Target Moon / Planet / Exoplanet / Star System
    const isLunarTarget = mission.destinationName.toLowerCase().includes('moon') || mission.destinationName.toLowerCase().includes('luna');
    const targetGeo = new THREE.SphereGeometry(isLunarTarget ? 3.8 : 6.8, 24, 24);
    const targetMat = new THREE.MeshStandardMaterial({
      color: isLunarTarget ? 0xe2e8f0 : 0xf59e0b,
      emissive: isLunarTarget ? 0x64748b : 0xd97706,
      emissiveIntensity: 0.55,
      roughness: 0.35,
    });
    const targetMesh = new THREE.Mesh(targetGeo, targetMat);
    targetMesh.position.set(65, 0, 0);
    disposables.push(targetGeo, targetMat);
    scene.add(targetMesh);

    const haloGeo = new THREE.TorusGeometry(10.5, 0.35, 12, 48);
    const haloMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.65 });
    const targetHalo = new THREE.Mesh(haloGeo, haloMat);
    targetHalo.position.copy(targetMesh.position);
    targetHalo.rotation.x = Math.PI / 3;
    disposables.push(haloGeo, haloMat);
    scene.add(targetHalo);

    // Geodesic Trajectory Curve
    const curvePoints = mission.waypoints3D.map((wp) => new THREE.Vector3(wp.x, wp.y, wp.z));
    const curve = new THREE.CatmullRomCurve3(curvePoints);
    const tubeGeo = new THREE.TubeGeometry(curve, 72, 0.55, 8, false);
    const tubeMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.85 });
    disposables.push(tubeGeo, tubeMat);
    scene.add(new THREE.Mesh(tubeGeo, tubeMat));

    // Composite Multi-Part Starship Group (Hull + Bridge + Warp Ring + Ion Plume)
    const shipGroup = new THREE.Group();
    const hullGeo = new THREE.ConeGeometry(2.4, 9.5, 16);
    hullGeo.rotateZ(-Math.PI / 2);
    const hullMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.25 });
    const hullMesh = new THREE.Mesh(hullGeo, hullMat);

    const ringGeo = new THREE.TorusGeometry(3.8, 0.4, 12, 32);
    ringGeo.rotateY(Math.PI / 2);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x06b6d4, emissiveIntensity: 0.8, roughness: 0.2 });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);

    const plumeGeo = new THREE.ConeGeometry(1.5, 5.0, 12);
    plumeGeo.rotateZ(Math.PI / 2);
    const plumeMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.85 });
    const plumeMesh = new THREE.Mesh(plumeGeo, plumeMat);
    plumeMesh.position.x = -6.2;

    const canopyGeo = new THREE.SphereGeometry(1.2, 12, 12);
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, metalness: 0.9 });
    const canopyMesh = new THREE.Mesh(canopyGeo, canopyMat);
    canopyMesh.position.set(1.2, 1.3, 0);

    disposables.push(hullGeo, hullMat, ringGeo, ringMat, plumeGeo, plumeMat, canopyGeo, canopyMat);
    shipGroup.add(hullMesh, ringMesh, plumeMesh, canopyMesh);
    scene.add(shipGroup);

    let animId = 0;
    let progress = 0;
    const radius = 148;

    const tick = () => {
      progress = (progress + 0.0028) % 1;
      const pos = curve.getPointAt(progress);
      const tangent = curve.getTangentAt(progress);
      shipGroup.position.copy(pos);
      shipGroup.lookAt(pos.clone().add(tangent));
      shipGroup.rotateY(-Math.PI / 2);
      ringMesh.rotation.x += 0.06;
      targetHalo.rotation.z += 0.015;

      const { yaw, pitch } = dragRef.current;
      camera.position.set(
        Math.sin(yaw) * Math.cos(pitch) * radius,
        Math.sin(pitch) * radius + 12,
        Math.cos(yaw) * Math.cos(pitch) * radius
      );
      camera.lookAt(0, 4, 0);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        animId = window.setTimeout(() => requestAnimationFrame(tick), 80);
      } else {
        animId = requestAnimationFrame(tick);
      }
    };
    tick();

    const handleResize = () => {
      if (!canvasMountRef.current) return;
      const w = canvasMountRef.current.clientWidth || 720;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
      clearTimeout(animId);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [mission]);

  const handleCopyPython = () => {
    if (!mission?.pythonVerificationScript) return;
    navigator.clipboard.writeText(mission.pythonVerificationScript);
    setCopiedPy(true);
    setTimeout(() => setCopiedPy(false), 1800);
  };

  return (
    <div className="bg-slate-900/95 border-2 border-cyan-500/60 shadow-[0_0_28px_rgba(6,182,212,0.22)] rounded-2xl p-5 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-cyan-500/30 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-950 via-slate-900 to-indigo-950 border border-cyan-400/80 flex items-center justify-center text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.4)]">
            <Compass className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-white">
                Function 43: ClaraAether — Relativistic Star-Lane & Time-Dilation Navigator
              </h3>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-950 border border-cyan-400/60 text-cyan-300">
                v7.3 FLAGSHIP #1
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Computes exact ship proper time (Δτ), Earth time dilation (Δt), Lorentz γ, light-signal delay, and 3D star-lane geodesics.
            </p>
          </div>
        </div>
        {onSendToChat && mission && (
          <button
            onClick={() =>
              onSendToChat(
                `ClaraAether Mission Briefing to ${mission.destinationName}: Ship Proper Time = ${mission.shipProperTimeYears} yrs, Earth Time = ${mission.earthElapsedTimeYears} yrs, Peak Velocity = ${mission.peakVelocityC}c, Gamma = ${mission.peakLorentzGamma}. Explain the relativistic mechanics in simple clear steps.`
              )
            }
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 text-white text-xs font-semibold flex items-center gap-1.5 hover:opacity-90 shrink-0"
          >
            <span>Discuss Mission in Chat</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
          <div className="font-semibold text-cyan-300 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5" />
            <span>1. Target Destination & Distance (Light-Years)</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {DESTINATION_PRESETS.map((dest) => (
              <button
                key={dest.id}
                onClick={() => {
                  setDestinationId(dest.id);
                  setCustomLy(dest.ly);
                  runNavigation({ destinationId: dest.id, distanceLightYears: dest.ly });
                }}
                className={`px-2.5 py-1 rounded-lg border font-medium transition-all ${
                  destinationId === dest.id
                    ? 'bg-cyan-950 border-cyan-400 text-cyan-200 font-bold'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {dest.label} ({dest.ly} ly)
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <span className="text-slate-400 shrink-0">Custom ly:</span>
            <input
              type="number"
              min="0.00001"
              step="0.5"
              value={customLy}
              onChange={(e) => {
                setDestinationId('custom');
                setCustomLy(Math.max(0.00001, Number(e.target.value) || 1));
              }}
              className="w-32 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white font-mono"
            />
            <button
              onClick={() => runNavigation()}
              disabled={isComputing}
              className="px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold disabled:opacity-50"
            >
              {isComputing ? 'Computing...' : 'Plot Trajectory'}
            </button>
          </div>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
          <div className="font-semibold text-purple-300 flex items-center gap-1.5">
            <Rocket className="w-3.5 h-3.5" />
            <span>2. Propulsion Drive & Proper Acceleration</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { id: 'relativistic_1g', label: '1g Relativistic' },
              { id: 'relativistic_2g', label: '2g Flip & Burn' },
              { id: 'z_wave_recycling_drive', label: 'Z-Wave Recycling (2.5g)' },
              { id: 'alcubierre_zain_warp', label: 'Alcubierre-Zain Warp' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  const nextMode = m.id as any;
                  const defaultG = nextMode === 'relativistic_1g' ? 1.0 : nextMode === 'relativistic_2g' ? 2.0 : 2.5;
                  setPropulsionMode(nextMode);
                  setProperAccelG(defaultG);
                  runNavigation({ propulsionMode: nextMode, properAccelG: defaultG });
                }}
                className={`px-2.5 py-1.5 rounded-lg border text-left transition-all ${
                  propulsionMode === m.id
                    ? 'bg-purple-950 border-purple-400 text-purple-200 font-bold'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          {propulsionMode === 'alcubierre_zain_warp' ? (
            <div className="flex items-center gap-3 pt-1">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-slate-400">Warp Factor ({warpFactor}x):</span>
              <input
                type="range"
                min="1.5"
                max="8.0"
                step="0.5"
                value={warpFactor}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setWarpFactor(v);
                  runNavigation({ warpFactor: v });
                }}
                className="flex-1 accent-cyan-400"
              />
            </div>
          ) : (
            <div className="flex items-center gap-3 pt-1">
              <Sliders className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-slate-400">Accel ({properAccelG}g):</span>
              <input
                type="range"
                min="0.5"
                max="6.0"
                step="0.5"
                value={properAccelG}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setProperAccelG(v);
                  runNavigation({ properAccelG: v });
                }}
                className="flex-1 accent-purple-400"
              />
            </div>
          )}
        </div>
      </div>

      {/* Interactive Three.js Viewport */}
      <div className="relative rounded-xl overflow-hidden border border-cyan-500/40 bg-slate-950">
        <div
          ref={canvasMountRef}
          onPointerDown={(e) => {
            dragRef.current.active = true;
            dragRef.current.lastX = e.clientX;
            dragRef.current.lastY = e.clientY;
          }}
          onPointerMove={(e) => {
            if (!dragRef.current.active) return;
            const dx = e.clientX - dragRef.current.lastX;
            const dy = e.clientY - dragRef.current.lastY;
            dragRef.current.lastX = e.clientX;
            dragRef.current.lastY = e.clientY;
            dragRef.current.yaw += dx * 0.008;
            dragRef.current.pitch = Math.max(-0.9, Math.min(1.1, dragRef.current.pitch + dy * 0.008));
          }}
          onPointerUp={() => {
            dragRef.current.active = false;
          }}
          onPointerLeave={() => {
            dragRef.current.active = false;
          }}
          className="w-full h-[340px] cursor-grab active:cursor-grabbing"
        />
        <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur border border-cyan-500/40 rounded-lg px-2.5 py-1 text-[10px] font-mono text-cyan-300">
          3D Geodesic Star-Lane · Drag to Orbit Camera
        </div>
      </div>

      {/* Telemetry Cards */}
      {mission && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
            <div className="bg-slate-950/90 border border-cyan-500/40 rounded-xl p-2.5">
              <div className="text-[10px] text-slate-400 flex items-center gap-1"><Clock className="w-3 h-3 text-cyan-400" /> Ship Time (Δτ)</div>
              <div className="text-sm font-bold text-cyan-300 font-mono mt-0.5">
                {mission.shipProperTimeYears < 0.05
                  ? `${(mission.shipProperTimeYears * 8766).toFixed(2)} hr`
                  : `${mission.shipProperTimeYears} yr`}
              </div>
            </div>
            <div className="bg-slate-950/90 border border-indigo-500/40 rounded-xl p-2.5">
              <div className="text-[10px] text-slate-400 flex items-center gap-1"><Globe className="w-3 h-3 text-indigo-400" /> Earth Time (Δt)</div>
              <div className="text-sm font-bold text-indigo-300 font-mono mt-0.5">
                {mission.earthElapsedTimeYears < 0.05
                  ? `${(mission.earthElapsedTimeYears * 8766).toFixed(2)} hr`
                  : `${mission.earthElapsedTimeYears} yr`}
              </div>
            </div>
            <div className="bg-slate-950/90 border border-emerald-500/40 rounded-xl p-2.5">
              <div className="text-[10px] text-slate-400 flex items-center gap-1"><Sparkles className="w-3 h-3 text-emerald-400" /> Distance</div>
              <div className="text-sm font-bold text-emerald-300 font-mono mt-0.5">
                {mission.distanceLightYears < 0.001
                  ? `${mission.distanceKm} km`
                  : `${mission.distanceLightYears} ly`}
              </div>
            </div>
            <div className="bg-slate-950/90 border border-purple-500/40 rounded-xl p-2.5">
              <div className="text-[10px] text-slate-400 flex items-center gap-1"><Zap className="w-3 h-3 text-purple-400" /> Peak Speed</div>
              <div className="text-sm font-bold text-purple-300 font-mono mt-0.5">
                {mission.peakVelocityC < 0.01
                  ? `${Math.round(mission.peakVelocityC * 299792.458).toLocaleString()} km/s`
                  : `${mission.peakVelocityC}c`}
              </div>
            </div>
            <div className="bg-slate-950/90 border border-amber-500/40 rounded-xl p-2.5">
              <div className="text-[10px] text-slate-400">Lorentz Factor γ</div>
              <div className="text-sm font-bold text-amber-300 font-mono mt-0.5">{mission.peakLorentzGamma}×</div>
            </div>
            <div className="bg-slate-950/90 border border-rose-500/40 rounded-xl p-2.5">
              <div className="text-[10px] text-slate-400 flex items-center gap-1"><Radio className="w-3 h-3 text-rose-400" /> Signal / Doppler</div>
              <div className="text-sm font-bold text-rose-300 font-mono mt-0.5">
                {mission.lightSignalDelayYears < 0.001
                  ? `${(mission.lightSignalDelayYears * 31557600).toFixed(2)}s`
                  : `${mission.lightSignalDelayYears}y`} · {mission.dopplerShiftFactor}×
              </div>
            </div>
          </div>

          <div className="p-3 bg-slate-950/80 border border-cyan-500/30 rounded-xl text-xs text-slate-200 flex items-center justify-between flex-wrap gap-2">
            <span>{mission.missionSummary}</span>
            <button
              onClick={handleCopyPython}
              className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-cyan-300 font-mono text-[11px] flex items-center gap-1.5"
            >
              {copiedPy ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedPy ? 'Copied Python Script' : 'Copy Relativistic Python Verifier'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
