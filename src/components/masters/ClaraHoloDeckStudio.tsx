import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Sliders,
  Sparkles,
  FileText,
  ArrowRight,
  Layers,
  Eye,
} from 'lucide-react';
import * as THREE from 'three';
import { ClaraHoloDeckResult } from '../../types/clara';
import { claraApi } from '../../services/claraApi';

interface ClaraHoloDeckStudioProps {
  onSendToChat?: (prompt: string) => void;
  initialSurface?: ClaraHoloDeckResult;
}

const HOLODECK_PRESETS = [
  { label: 'Z-Wave Soliton Collision', prompt: 'Z-Wave Collision Soliton Interference' },
  { label: 'Black Hole Gravity Well', prompt: 'Schwarzschild Black Hole Gravity Well' },
  { label: 'Quantum Ripple', prompt: 'Quantum Probability Wavefunction Ripple' },
  { label: 'Toroidal Plasma', prompt: 'Toroidal Magnetic Plasma Containment' },
  { label: 'Hyperbolic Saddle Warp', prompt: 'Hyperbolic Spacetime Saddle Warp' },
];

function evaluateHeight(
  presetKey: ClaraHoloDeckResult['presetKey'],
  x: number,
  y: number,
  omega: number,
  amp: number,
  kappa: number
): number {
  const r = Math.sqrt(x * x + y * y);
  if (presetKey === 'schwarzschild_well') {
    return -(2.5 * amp) / Math.sqrt(r * r + 1.2 + 1 / Math.max(0.05, kappa));
  }
  if (presetKey === 'quantum_ripple') {
    return (amp * Math.sin(omega * r * 0.45)) / (1 + 0.03 * kappa * r * r);
  }
  if (presetKey === 'toroidal_plasma') {
    const ring = r - 10.5;
    return amp * Math.cos(ring * 0.4 * omega) * Math.exp((-kappa * ring * ring) / 24);
  }
  if (presetKey === 'hyperbolic_saddle') {
    return 0.035 * amp * (x * x - y * y) * Math.cos(0.12 * omega * r) * Math.exp(-0.004 * kappa * r * r);
  }
  const r1 = Math.sqrt((x + 5) * (x + 5) + y * y);
  const r2 = Math.sqrt((x - 5) * (x - 5) + y * y);
  return (
    0.65 *
    amp *
    (Math.cos(omega * r1 * 0.45) * Math.exp(-kappa * r1 * 0.08) +
      Math.cos(omega * r2 * 0.45) * Math.exp(-kappa * r2 * 0.08))
  );
}

export const ClaraHoloDeckStudio: React.FC<ClaraHoloDeckStudioProps> = ({ onSendToChat, initialSurface }) => {
  const [promptInput, setPromptInput] = useState(initialSurface?.promptOrEquation || 'Z-Wave Collision Soliton Interference');
  const [omega, setOmega] = useState(initialSurface?.frequencyOmega ?? 2.2);
  const [amp, setAmp] = useState(initialSurface?.amplitudeA ?? 7.5);
  const [kappa, setKappa] = useState(initialSurface?.couplingKappa ?? 0.45);
  const [wireframe, setWireframe] = useState(true);
  const [isSculpting, setIsSculpting] = useState(false);
  const [holoResult, setHoloResult] = useState<ClaraHoloDeckResult | null>(initialSurface || null);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, yaw: 0.65, pitch: 0.55 });
  const liveParamsRef = useRef({ omega: 2.2, amp: 7.5, kappa: 0.45, wireframe: true });

  liveParamsRef.current = { omega, amp, kappa, wireframe };

  useEffect(() => {
    if (initialSurface) {
      setHoloResult(initialSurface);
      setPromptInput(initialSurface.promptOrEquation);
      setOmega(initialSurface.frequencyOmega);
      setAmp(initialSurface.amplitudeA);
      setKappa(initialSurface.couplingKappa);
      return;
    }
    claraApi
      .getLatestClaraHoloDeckSurface()
      .then((res) => {
        setHoloResult(res);
        setPromptInput(res.promptOrEquation);
        setOmega(res.frequencyOmega);
        setAmp(res.amplitudeA);
        setKappa(res.couplingKappa);
      })
      .catch((err) => console.warn('ClaraHoloDeck load notice:', err));
  }, [initialSurface]);

  const handleSculpt = async (customPrompt?: string) => {
    setIsSculpting(true);
    setPdfNotice(null);
    const targetPrompt = customPrompt ?? promptInput;
    try {
      const res = await claraApi.sculptClaraHoloDeckSurface({
        promptOrEquation: targetPrompt,
        frequencyOmega: omega,
        amplitudeA: amp,
        couplingKappa: kappa,
        resolution: 44,
      });
      setHoloResult(res);
    } catch (err) {
      console.error('ClaraHoloDeck sculpt failed:', err);
    } finally {
      setIsSculpting(false);
    }
  };

  const handleExportPdf = async () => {
    if (!holoResult) return;
    setPdfNotice('Compiling ReportLab 3D Hologram Specification PDF...');
    try {
      const res = await claraApi.generatePdf({
        prompt: `${holoResult.title}: LaTeX ${holoResult.latexEquation}, omega=${omega}, A=${amp}, kappa=${kappa}. ${holoResult.physicalExplanation}`,
        title: `ClaraHoloDeck - ${holoResult.title}`,
        engine: 'ReportLab',
      });
      setPdfNotice(`PDF ready: ${res.pdf?.fileName || 'Compiled successfully'} (check Master 5: Files or downloads).`);
      if (res.pdf?.downloadUrl) {
        const a = document.createElement('a');
        a.href = res.pdf.downloadUrl;
        a.download = res.pdf.fileName || 'ClaraHoloDeck_Surface.pdf';
        a.click();
      }
    } catch {
      setPdfNotice('Could not compile PDF snapshot right now.');
    }
  };

  useEffect(() => {
    if (!canvasMountRef.current || !holoResult) return;
    const container = canvasMountRef.current;
    const width = container.clientWidth || 720;
    const height = 350;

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
    scene.background = new THREE.Color(0x040712);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xcbd5e1, 0.9));
    const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.8);
    dirLight.position.set(25, 45, 30);
    scene.add(dirLight);

    const segs = holoResult.resolution || 44;
    const size = (holoResult.gridRange || 22) * 2;
    const planeGeo = new THREE.PlaneGeometry(size, size, segs, segs);
    planeGeo.rotateX(-Math.PI / 2);

    const vertCount = planeGeo.attributes.position.count;
    const colors = new Float32Array(vertCount * 3);
    planeGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const surfaceMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      wireframe: liveParamsRef.current.wireframe,
      side: THREE.DoubleSide,
      roughness: 0.35,
      metalness: 0.25,
    });
    const surfaceMesh = new THREE.Mesh(planeGeo, surfaceMat);
    scene.add(surfaceMesh);

    const baseGrid = new THREE.GridHelper(size + 8, 20, 0x312e81, 0x0f172a);
    baseGrid.position.y = -14;
    scene.add(baseGrid);

    const cLow = new THREE.Color(0x6366f1);
    const cMid = new THREE.Color(0x06b6d4);
    const cHigh = new THREE.Color(0xf43f5e);
    const tmpColor = new THREE.Color();

    let animId = 0;
    let phase = 0;
    const camDist = 52;

    const tick = () => {
      phase += 0.03;
      const { omega: w, amp: a, kappa: k, wireframe: wf } = liveParamsRef.current;
      surfaceMat.wireframe = wf;

      const posAttr = planeGeo.attributes.position as THREE.BufferAttribute;
      const colAttr = planeGeo.attributes.color as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const zCoord = posAttr.getZ(i);
        const h = evaluateHeight(holoResult.presetKey, x, zCoord, w, a, k) * (0.94 + 0.06 * Math.sin(phase));
        posAttr.setY(i, h);

        const norm = Math.max(0, Math.min(1, (h + a) / Math.max(1, 2 * a)));
        if (norm < 0.5) {
          tmpColor.lerpColors(cLow, cMid, norm * 2);
        } else {
          tmpColor.lerpColors(cMid, cHigh, (norm - 0.5) * 2);
        }
        colAttr.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
      planeGeo.computeVertexNormals();

      const { yaw, pitch } = dragRef.current;
      camera.position.set(
        Math.sin(yaw) * Math.cos(pitch) * camDist,
        Math.sin(pitch) * camDist + 6,
        Math.cos(yaw) * Math.cos(pitch) * camDist
      );
      camera.lookAt(0, 0, 0);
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
      planeGeo.dispose();
      surfaceMat.dispose();
      renderer.dispose();
    };
  }, [holoResult]);

  return (
    <div className="bg-slate-900/95 border-2 border-purple-500/60 shadow-[0_0_28px_rgba(168,85,247,0.22)] rounded-2xl p-5 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-purple-500/30 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-950 via-slate-900 to-rose-950 border border-purple-400/80 flex items-center justify-center text-purple-300 shadow-[0_0_12px_rgba(168,85,247,0.4)]">
            <Box className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-white">
                Function 44: ClaraHoloDeck — Live Equation-to-3D Hologram Reality Sculptor
              </h3>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-purple-950 border border-purple-400/60 text-purple-300">
                v7.3 3D SCULPTOR
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Type any physics concept or equation to sculpt an interactive 3D holographic manifold with live parameter sliders.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportPdf}
            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-purple-500/50 hover:border-purple-400 text-purple-300 text-xs font-semibold flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>
          {onSendToChat && holoResult && (
            <button
              onClick={() =>
                onSendToChat(
                  `Explain this 3D HoloDeck equation "${holoResult.title}" (${holoResult.latexEquation}) with frequency=${omega}, amplitude=${amp}, coupling=${kappa}.`
                )
              }
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-rose-600 text-white text-xs font-semibold flex items-center gap-1.5 hover:opacity-90"
            >
              <span>Analyze in Chat</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Prompt + Presets */}
      <div className="space-y-2.5 text-xs">
        <div className="flex gap-2">
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSculpt()}
            placeholder="Describe or enter a physics manifold (e.g. Black Hole Gravity Well, Z-Wave Soliton, Quantum Ripple)..."
            className="flex-1 bg-slate-950 border border-purple-500/50 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-purple-400"
          />
          <button
            onClick={() => handleSculpt()}
            disabled={isSculpting}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:opacity-90 text-white font-semibold flex items-center gap-1.5 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isSculpting ? 'Sculpting...' : 'Sculpt 3D'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {HOLODECK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => {
                setPromptInput(preset.prompt);
                handleSculpt(preset.prompt);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 hover:border-purple-400 text-slate-300 hover:text-purple-200 transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Parameter Sliders */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs">
        <div className="space-y-1">
          <div className="flex justify-between text-slate-400">
            <span className="flex items-center gap-1"><Sliders className="w-3 h-3 text-cyan-400" /> Frequency ω</span>
            <span className="font-mono text-cyan-300 font-bold">{omega.toFixed(1)}</span>
          </div>
          <input type="range" min="0.4" max="6.0" step="0.2" value={omega} onChange={(e) => setOmega(Number(e.target.value))} className="w-full accent-cyan-400" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-slate-400">
            <span className="flex items-center gap-1"><Layers className="w-3 h-3 text-purple-400" /> Amplitude A</span>
            <span className="font-mono text-purple-300 font-bold">{amp.toFixed(1)}</span>
          </div>
          <input type="range" min="1.0" max="15.0" step="0.5" value={amp} onChange={(e) => setAmp(Number(e.target.value))} className="w-full accent-purple-400" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-slate-400">
            <span>Coupling κ</span>
            <span className="font-mono text-rose-300 font-bold">{kappa.toFixed(2)}</span>
          </div>
          <input type="range" min="0.1" max="2.5" step="0.05" value={kappa} onChange={(e) => setKappa(Number(e.target.value))} className="w-full accent-rose-400" />
        </div>
        <div className="flex items-center justify-center">
          <button
            onClick={() => setWireframe(!wireframe)}
            className={`w-full py-2 px-3 rounded-lg border font-semibold flex items-center justify-center gap-1.5 transition-all ${
              wireframe
                ? 'bg-purple-950 border-purple-400 text-purple-200'
                : 'bg-cyan-950 border-cyan-400 text-cyan-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{wireframe ? 'Hologram Wireframe' : 'Solid Shaded Mesh'}</span>
          </button>
        </div>
      </div>

      {/* Three.js Viewport */}
      <div className="relative rounded-xl overflow-hidden border border-purple-500/40 bg-slate-950">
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
            dragRef.current.yaw += dx * 0.009;
            dragRef.current.pitch = Math.max(-0.4, Math.min(1.25, dragRef.current.pitch + dy * 0.009));
          }}
          onPointerUp={() => {
            dragRef.current.active = false;
          }}
          onPointerLeave={() => {
            dragRef.current.active = false;
          }}
          className="w-full h-[350px] cursor-grab active:cursor-grabbing"
        />
        <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur border border-purple-500/40 rounded-lg px-2.5 py-1 text-[10px] font-mono text-purple-300">
          {holoResult?.title || 'ClaraHoloDeck'} · Drag to Orbit
        </div>
      </div>

      {holoResult && (
        <div className="p-3.5 bg-slate-950/90 border border-purple-500/30 rounded-xl space-y-1.5 text-xs">
          <div className="font-mono text-cyan-300 font-bold break-all">LaTeX: {holoResult.latexEquation}</div>
          <div className="text-slate-300">{holoResult.physicalExplanation}</div>
          <div className="text-[11px] font-mono text-slate-400">
            Mesh Vertices: {holoResult.stats.vertexCount} · Range Z: [{holoResult.stats.minZ}, {holoResult.stats.maxZ}]
          </div>
          {pdfNotice && <div className="text-emerald-400 font-mono text-[11px] pt-1">{pdfNotice}</div>}
        </div>
      )}
    </div>
  );
};
