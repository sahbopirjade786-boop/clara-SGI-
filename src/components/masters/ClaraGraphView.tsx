import React, { useState, useEffect, useRef } from 'react';
import { 
  Brain, 
  Search, 
  RotateCcw, 
  ZoomIn, 
  ZoomOut, 
  Sparkles, 
  Send, 
  ShieldCheck, 
  Activity, 
  Copy, 
  Check, 
  Atom, 
  Cpu, 
  RefreshCw, 
  Sliders, 
  ChevronRight, 
  Share2, 
  Layers, 
  Filter,
  CheckCircle2,
  Lock,
  Compass,
  FileCode,
  Network,
  Orbit,
  Zap,
  Play,
  Pause,
  Maximize2
} from 'lucide-react';
import { KnowledgeGraphNode, KnowledgeGraphEdge, GraphRAGCluster, GraphRAGQueryResponse } from '../../types/clara';
import { ClaraAPI } from '../../services/claraApi';

interface ClaraGraphViewProps {
  onSendToChat?: (prompt: string) => void;
}

const INITIAL_NODES: KnowledgeGraphNode[] = [
  // 1. Zain Mazhar Peerzada Space Research & Theoretical Physics [LOSSLESS_PERMANENT]
  {
    id: 'graph-z-wave-theory',
    label: 'Zain Mazhar Peerzada: Z-Wave Collision & Recycling Theory',
    category: 'theory',
    description: 'Postulates high-energy wave packet constructive collision dynamics inducing localized spacetime curvature fluctuations and an entropy-reversing topological matter/energy recycling loop.',
    tags: ['Z-Wave', 'Recycling Theory', 'Theoretical Physics', 'Cosmological Equilibrium', 'Entropy Reversal', 'Zain Research'],
    connections: ['graph-relativistic-dynamics', 'graph-swarm-tot-mcts', 'arch-gemini-cascade'],
    importance: 100,
    x: 0,
    y: -40,
    z: 80,
    timeDecayScore: 1.0,
    lastAccessed: new Date().toISOString(),
    accessCount: 42,
    cluster: 'Z-Wave Theoretical Physics',
    clusterColor: '#06b6d4',
    retentionPriority: 'lossless_permanent',
    mathFormalism: '\\nabla_\\mu Z^{\\mu\\nu} + \\Gamma^\\nu_{\\alpha\\beta} Z^{\\alpha\\beta} = \\kappa \\mathcal{R}_{\\text{recycle}}(T^{\\mu\\nu}_\\text{vacuum})',
    zainVerified: true,
  },
  {
    id: 'graph-relativistic-dynamics',
    label: 'Relativistic Trajectories & Continuous-Time 2g Warp',
    category: 'space_research',
    description: 'Continuous-time closed-form trajectory integration under sustained 2g relativistic acceleration with real-time gamma dilation time calculations.',
    tags: ['Astro-Dynamics', 'Relativistic Flight', '2g Warp', 'Continuous-Time', 'Space Mission'],
    connections: ['graph-z-wave-theory', 'graph-space-mission-sim'],
    importance: 98,
    x: -90,
    y: 20,
    z: 110,
    timeDecayScore: 1.0,
    lastAccessed: new Date().toISOString(),
    accessCount: 29,
    cluster: 'Astro-Dynamics & Space Flight',
    clusterColor: '#38bdf8',
    retentionPriority: 'lossless_permanent',
    mathFormalism: '\\frac{d(\\gamma m \\mathbf{v})}{dt} = \\mathbf{F}_{\\text{propulsion}}(t) + \\mathbf{F}_{\\text{grav}}',
    zainVerified: true,
  },
  {
    id: 'graph-space-mission-sim',
    label: 'Cosmic Orbit & Gravitational Assist Mechanics',
    category: 'space_research',
    description: 'Multi-body orbital propagation, N-body perturbation modeling, planetary hyperbolic flyby trajectories, and Delta-V budget optimization.',
    tags: ['Orbital Mechanics', 'Hyperbolic Flyby', 'Delta-V', 'Multiverse Sim', 'Planetary Assist'],
    connections: ['graph-relativistic-dynamics', 'proj-clara-os'],
    importance: 95,
    x: 90,
    y: 20,
    z: 110,
    timeDecayScore: 1.0,
    lastAccessed: new Date().toISOString(),
    accessCount: 21,
    cluster: 'Astro-Dynamics & Space Flight',
    clusterColor: '#38bdf8',
    retentionPriority: 'lossless_permanent',
    mathFormalism: '\\mathbf{a}_{\\text{pert}} = \\sum_{j \\neq i} G m_j \\left[ \\frac{\\mathbf{r}_j - \\mathbf{r}_i}{|\\mathbf{r}_j - \\mathbf{r}_i|^3} - \\frac{\\mathbf{r}_j}{|\\mathbf{r}_j|^3} \\right]',
    zainVerified: true,
  },

  // 2. Autonomous Multi-Agent Swarm & MCTS [LOSSLESS_PERMANENT]
  {
    id: 'graph-swarm-tot-mcts',
    label: 'Autonomous Multi-Agent Swarm & Tree-of-Thoughts (ToT) MCTS',
    category: 'architecture',
    description: 'Virtual expert nodes (Lead Physicist, Code Architect, Math Solver, Critical Reviewer) executing parallel ToT exploration paths scored with Monte Carlo Tree Search rollouts.',
    tags: ['Multi-Agent', 'Tree-of-Thoughts', 'MCTS', 'Swarm Orchestration', 'Simulation'],
    connections: ['graph-z-wave-theory', 'graph-self-healing-code', 'proj-clara-os'],
    importance: 99,
    x: 0,
    y: -120,
    z: 40,
    timeDecayScore: 1.0,
    lastAccessed: new Date().toISOString(),
    accessCount: 38,
    cluster: 'Multi-Agent Autonomous Swarm',
    clusterColor: '#a855f7',
    retentionPriority: 'lossless_permanent',
    codeSnippet: 'orchestrator.spawn_swarm([Physicist, Coder, MathSolver, Reviewer]).run_mcts_tot(depth=4, rollouts=5000)',
    zainVerified: true,
  },

  // 3. Autonomous Self-Healing Code & PDF Compilers [LOSSLESS_PERMANENT]
  {
    id: 'graph-self-healing-code',
    label: 'ClaraGuard Autonomous Runtime Self-Healing Sandbox',
    category: 'code',
    description: 'Zero-human-intervention code compiler that catches syntax, AST, and runtime errors, reads diagnostic logs, synthesizes verified patches, and re-executes seamlessly.',
    tags: ['Self-Healing', 'ClaraGuard', 'AST Debugger', 'Autonomous Patch', 'Mobile Developer'],
    connections: ['graph-swarm-tot-mcts', 'graph-python-pdf-engine', 'proj-clara-os'],
    importance: 99,
    x: -120,
    y: -80,
    z: -40,
    timeDecayScore: 1.0,
    lastAccessed: new Date().toISOString(),
    accessCount: 45,
    cluster: 'Autonomous Self-Healing Code',
    clusterColor: '#10b981',
    retentionPriority: 'lossless_permanent',
    codeSnippet: 'def self_heal(ast_node, error_trace):\n    candidate = synthesizer.patch(error_trace)\n    return verify_in_sandbox(candidate)',
    zainVerified: true,
  },
  {
    id: 'graph-python-pdf-engine',
    label: 'Python ReportLab & FPDF2 Vector PDF Synthesis Core',
    category: 'code',
    description: 'Genuine server-side Python PDF generation pipeline generating downloadable scientific dossiers, charts, and mathematical reports for Zain without dummy hashes.',
    tags: ['ReportLab', 'FPDF2', 'Vector PDF', 'Scientific Dossier', 'No-Mock-Links'],
    connections: ['graph-self-healing-code', 'proj-clara-os'],
    importance: 94,
    x: -180,
    y: -30,
    z: -30,
    timeDecayScore: 1.0,
    lastAccessed: new Date().toISOString(),
    accessCount: 22,
    cluster: 'Autonomous Self-Healing Code',
    clusterColor: '#10b981',
    retentionPriority: 'lossless_permanent',
    codeSnippet: 'from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table\ndoc = SimpleDocTemplate(filepath)\ndoc.build(story)',
    zainVerified: true,
  },

  // 4. Core Active Projects & Architectures
  {
    id: 'proj-clara-os',
    label: 'Clara ZI Cloud Neural OS',
    category: 'project',
    description: 'Enterprise 10-Master Assistant with Cloud-only Gemini model cascade, strict async middleware pipeline, and zero synthetic mock fallbacks.',
    tags: ['Architecture', 'Cloud Neural', 'Master OS', '10 Modules'],
    connections: ['arch-gemini-cascade', 'arch-async-middleware', 'proj-clara-oslink', 'proj-clara-stream', 'graph-z-wave-theory'],
    importance: 98,
    x: 0,
    y: 0,
    z: 0,
    timeDecayScore: 1.0,
    lastAccessed: new Date().toISOString(),
    accessCount: 50,
    cluster: 'Active OS & Neural Systems',
    clusterColor: '#6366f1',
    retentionPriority: 'lossless_permanent',
    zainVerified: true,
  },
  {
    id: 'proj-clara-oslink',
    label: 'ClaraOS-Link Device Bridge',
    category: 'project',
    description: 'Autonomous System & Device Action Bridge for PC/Android execution, directory tree management, and workflow automation macros.',
    tags: ['System Bridge', 'Autonomous', 'CLI', 'Device Control'],
    connections: ['proj-clara-os', 'arch-async-middleware'],
    importance: 92,
    x: -160,
    y: 60,
    z: 30,
    timeDecayScore: 0.98,
    lastAccessed: new Date().toISOString(),
    accessCount: 15,
    cluster: 'Active OS & Neural Systems',
    clusterColor: '#6366f1',
    retentionPriority: 'high',
    zainVerified: true,
  },
  {
    id: 'proj-clara-stream',
    label: 'ClaraStream Full-Duplex',
    category: 'project',
    description: 'Ultra-low latency continuous voice duplex engine with fluid barge-in interruptions and dynamic tone modulation.',
    tags: ['Full-Duplex', 'Audio', 'Barge-In', '28ms'],
    connections: ['proj-clara-os', 'mem-voice-pref'],
    importance: 94,
    x: 160,
    y: 60,
    z: -30,
    timeDecayScore: 0.97,
    lastAccessed: new Date().toISOString(),
    accessCount: 19,
    cluster: 'Active OS & Neural Systems',
    clusterColor: '#6366f1',
    retentionPriority: 'high',
    zainVerified: true,
  },
  {
    id: 'arch-gemini-cascade',
    label: 'Gemini Model Cascade',
    category: 'architecture',
    description: 'Cascade prioritizing fast models (gemini-3.5-flash, gemini-3.5-flash-lite, gemini-3.1-flash-lite) with automated circuit-breaker quota protection.',
    tags: ['Gemini 3.5', 'Sub-Second', 'Circuit Breaker', 'High-Speed'],
    connections: ['proj-clara-os', 'arch-async-middleware'],
    importance: 96,
    x: -80,
    y: -140,
    z: 50,
    timeDecayScore: 0.99,
    lastAccessed: new Date().toISOString(),
    accessCount: 30,
    cluster: 'Active OS & Neural Systems',
    clusterColor: '#6366f1',
    retentionPriority: 'lossless_permanent',
    zainVerified: true,
  },
  {
    id: 'arch-async-middleware',
    label: 'Strict Async Middleware',
    category: 'architecture',
    description: 'Decoupled UI state machine with AbortController, request deduplication, and zero premature fallback to mock phrases.',
    tags: ['Middleware', 'Async/Await', 'AbortSignal', 'Resilience'],
    connections: ['proj-clara-os', 'arch-gemini-cascade'],
    importance: 91,
    x: 80,
    y: -140,
    z: -50,
    timeDecayScore: 0.95,
    lastAccessed: new Date().toISOString(),
    accessCount: 16,
    cluster: 'Active OS & Neural Systems',
    clusterColor: '#6366f1',
    retentionPriority: 'high',
    zainVerified: true,
  },

  // 5. Gaming Strategies & Arena Tactics
  {
    id: 'game-valkyrie',
    label: 'Valkyrie Aerial DPS Strategy',
    category: 'gaming',
    description: 'Tactical aerial dominance build: VTOL Jet micro-bursts, missile swarm zoning, and sky-to-ground sniper crossfire in Pole Gaming Arena.',
    tags: ['Apex/Arena', 'Valkyrie', 'Aerial DPS', 'High-Ground'],
    connections: ['game-pole-arena'],
    importance: 88,
    x: 180,
    y: -60,
    z: 20,
    timeDecayScore: 0.92,
    lastAccessed: new Date().toISOString(),
    accessCount: 12,
    cluster: 'Gaming Strategies',
    clusterColor: '#f97316',
    retentionPriority: 'standard',
    zainVerified: true,
  },
  {
    id: 'game-cajeta',
    label: 'Cajeta Tank-Burst Build',
    category: 'gaming',
    description: 'Armor fortification + close-quarters explosive burst combos designed to disrupt aggressive flankers in tournament skirmishes.',
    tags: ['Tank', 'Burst DPS', 'Frontline', 'Fortification'],
    connections: ['game-valkyrie', 'game-kitsune'],
    importance: 85,
    x: -260,
    y: 70,
    z: -40,
    timeDecayScore: 0.90,
    lastAccessed: new Date().toISOString(),
    accessCount: 9,
    cluster: 'Gaming Strategies',
    clusterColor: '#f97316',
    retentionPriority: 'standard',
    zainVerified: true,
  },
  {
    id: 'game-kitsune',
    label: 'Kitsune Shadow Agility',
    category: 'gaming',
    description: 'High-speed repositioning, decoy illusion evasion, and instant flank-strike mechanics with 120 FPS frame optimization.',
    tags: ['Agility', 'Stealth', 'Flank', 'Shadow Strike'],
    connections: ['game-unicorn', 'game-cajeta'],
    importance: 87,
    x: -180,
    y: 160,
    z: 60,
    timeDecayScore: 0.91,
    lastAccessed: new Date().toISOString(),
    accessCount: 11,
    cluster: 'Gaming Strategies',
    clusterColor: '#f97316',
    retentionPriority: 'standard',
    zainVerified: true,
  },
  {
    id: 'game-unicorn',
    label: 'Unicorn Celestial Synergy',
    category: 'gaming',
    description: 'Team support and hyper-regen aura providing 35% cooldown reduction and crowd control cleanse for high-tier ranked matches.',
    tags: ['Support', 'Aura', 'Celestial', 'CDR'],
    connections: ['game-kitsune', 'game-pole-arena'],
    importance: 83,
    x: -110,
    y: 200,
    z: -70,
    timeDecayScore: 0.89,
    lastAccessed: new Date().toISOString(),
    accessCount: 8,
    cluster: 'Gaming Strategies',
    clusterColor: '#f97316',
    retentionPriority: 'standard',
    zainVerified: true,
  },
  {
    id: 'game-pole-arena',
    label: 'Pole Gaming Arena Master Tactics',
    category: 'gaming',
    description: 'Clara Gaming Master engine featuring reaction-time training drills, match analytics, and dynamic crosshair optimizer.',
    tags: ['Arena', 'Crosshair', 'Aim Drill', 'Tactics'],
    connections: ['game-valkyrie', 'game-unicorn', 'proj-clara-os'],
    importance: 90,
    x: 150,
    y: -110,
    z: 40,
    timeDecayScore: 0.91,
    lastAccessed: new Date().toISOString(),
    accessCount: 10,
    cluster: 'Gaming Strategies',
    clusterColor: '#f97316',
    retentionPriority: 'standard',
    zainVerified: true,
  },

  // 6. Anime Lore Matrix
  {
    id: 'anime-gojo-limitless',
    label: 'Satoru Gojo: Limitless & Six Eyes',
    category: 'anime',
    description: 'Jujutsu Kaisen: Infinity neutral barrier, Blue convergence, Red divergence, Hollow Purple annihilation, and Unlimited Void Domain.',
    tags: ['JJK', 'Gojo', 'Limitless', 'Domain Expansion'],
    connections: ['anime-sukuna-shrine', 'proj-clara-os'],
    importance: 96,
    x: 210,
    y: 80,
    z: 60,
    timeDecayScore: 0.96,
    lastAccessed: new Date().toISOString(),
    accessCount: 25,
    cluster: 'Anime Lore Matrix',
    clusterColor: '#ec4899',
    retentionPriority: 'high',
    zainVerified: true,
  },
  {
    id: 'anime-sukuna-shrine',
    label: 'Ryomen Sukuna: Malevolent Shrine',
    category: 'anime',
    description: 'Jujutsu Kaisen: Dismantle and Cleave slashing attacks, Open-Barrier Domain Expansion, and Space-Cutting World Slash.',
    tags: ['JJK', 'Sukuna', 'Malevolent Shrine', 'World Slash'],
    connections: ['anime-gojo-limitless'],
    importance: 94,
    x: 270,
    y: 40,
    z: -60,
    timeDecayScore: 0.94,
    lastAccessed: new Date().toISOString(),
    accessCount: 23,
    cluster: 'Anime Lore Matrix',
    clusterColor: '#ec4899',
    retentionPriority: 'high',
    zainVerified: true,
  },
  {
    id: 'anime-gear-5-luffy',
    label: 'Monkey D. Luffy: Gear 5 Sun God Nika',
    category: 'anime',
    description: 'One Piece: Awakening of the Hito Hito no Mi, Model: Nika. Ultimate freedom, cartoon physics reality manipulation, and Drums of Liberation.',
    tags: ['One Piece', 'Gear 5', 'Nika', 'Conqueror Haki'],
    connections: ['anime-haki-infusion', 'anime-gojo-limitless'],
    importance: 97,
    x: 200,
    y: 150,
    z: 40,
    timeDecayScore: 0.97,
    lastAccessed: new Date().toISOString(),
    accessCount: 26,
    cluster: 'Anime Lore Matrix',
    clusterColor: '#ec4899',
    retentionPriority: 'high',
    zainVerified: true,
  },
  {
    id: 'anime-haki-infusion',
    label: 'Advanced Conqueror\'s Haki (Haoshoku)',
    category: 'anime',
    description: 'One Piece: Flowing Conqueror\'s Haki coating attacks without physical contact, splitting skies in clashes between top-tier emperors.',
    tags: ['One Piece', 'Haki', 'Haoshoku', 'Sky Split'],
    connections: ['anime-gear-5-luffy'],
    importance: 90,
    x: 130,
    y: 210,
    z: -30,
    timeDecayScore: 0.93,
    lastAccessed: new Date().toISOString(),
    accessCount: 17,
    cluster: 'Anime Lore Matrix',
    clusterColor: '#ec4899',
    retentionPriority: 'standard',
    zainVerified: true,
  },

  // 7. Learned Preferences Vault
  {
    id: 'mem-voice-pref',
    label: "Zain's Hinglish Voice Signature",
    category: 'memory',
    description: 'Learned preference for natural Hinglish blending, rapid direct technical explanations, and proactive system optimization suggestions.',
    tags: ['Voice Vault', 'Hinglish', 'Zain Preference', 'Continuous Learning'],
    connections: ['proj-clara-stream', 'proj-clara-os'],
    importance: 95,
    x: 0,
    y: 170,
    z: 20,
    timeDecayScore: 1.0,
    lastAccessed: new Date().toISOString(),
    accessCount: 40,
    cluster: 'Learned Preferences Vault',
    clusterColor: '#10b981',
    retentionPriority: 'lossless_permanent',
    zainVerified: true,
  },
  {
    id: 'mem-zero-mock',
    label: 'Strict Zero-Mock Mandate',
    category: 'memory',
    description: 'System rule: never output canned or placeholder answers. Always route directly to cloud neural models or execute actual tasks.',
    tags: ['Zero-Mock', 'ClaraGuard', 'Integrity', 'Verified'],
    connections: ['arch-async-middleware', 'proj-clara-os'],
    importance: 99,
    x: 0,
    y: -200,
    z: 0,
    timeDecayScore: 1.0,
    lastAccessed: new Date().toISOString(),
    accessCount: 44,
    cluster: 'Learned Preferences Vault',
    clusterColor: '#10b981',
    retentionPriority: 'lossless_permanent',
    zainVerified: true,
  },

  // 8. Clara ZI v7.1 Co-Pilot Extension Modules [LOSSLESS_PERMANENT]
  {
    id: 'graph-zwave-3d-sim',
    label: '3D Spatial Z-Wave Vector Matrix Engine',
    category: 'theory',
    description: 'Interactive Three.js physics simulator computing wave packet collisions, metric tensor distributions, and topological vacuum energy recycling loops.',
    tags: ['Z-Wave 3D', 'Three.js', 'Metric Tensor', 'Relativistic Simulation', 'Topological Loop'],
    connections: ['graph-z-wave-theory', 'graph-latex-dossier', 'proj-clara-os'],
    importance: 100,
    x: 280,
    y: -90,
    z: 220,
    orbitRadius: 360,
    orbitSpeed: 0.014,
    orbitInclination: 0.18,
    timeDecayScore: 1.0,
    lastAccessed: new Date().toISOString(),
    accessCount: 35,
    cluster: 'Z-Wave Theoretical Physics',
    clusterColor: '#06b6d4',
    retentionPriority: 'lossless_permanent',
    mathFormalism: 'g_{\\mu\\nu} = \\eta_{\\mu\\nu} + h_{\\mu\\nu}^{\\text{wave}} + h_{\\mu\\nu}^{\\text{recycle}}',
    zainVerified: true,
  },
  {
    id: 'graph-latex-dossier',
    label: 'Autonomous LaTeX Research Dossier Engine',
    category: 'theory',
    description: 'Auto-publishing paper compilation module linked with SymPy CAS and Z3 SMT pipeline, generating peer-review ready LaTeX journal structures and compiling verified PDFs.',
    tags: ['LaTeX Dossier', 'SymPy CAS', 'Z3 SMT', 'RevTeX 4-2', 'arXiv/PRD'],
    connections: ['graph-zwave-3d-sim', 'graph-python-pdf-engine', 'proj-clara-os'],
    importance: 98,
    x: -310,
    y: -100,
    z: 260,
    orbitRadius: 410,
    orbitSpeed: 0.012,
    orbitInclination: -0.15,
    timeDecayScore: 1.0,
    lastAccessed: new Date().toISOString(),
    accessCount: 31,
    cluster: 'Z-Wave Theoretical Physics',
    clusterColor: '#06b6d4',
    retentionPriority: 'lossless_permanent',
    mathFormalism: '\\nabla_\\mu T^{\\mu\\nu}_{\\text{total}} \\equiv 0',
    zainVerified: true,
  },
  {
    id: 'graph-voice-code-sync',
    label: 'Neural Edge Voice-to-Code Realtime Sync',
    category: 'code',
    description: 'Sub-5ms latency execution syncing between conceptual spoken voice inputs and code generation into line-by-line Python/PyTorch scripts with AST checks.',
    tags: ['Voice-to-Code', 'Sub-5ms', 'PyTorch AST', 'Co-Coding', 'Zero-Latency'],
    connections: ['graph-self-healing-code', 'proj-clara-stream', 'proj-clara-os'],
    importance: 97,
    x: -460,
    y: 110,
    z: -310,
    orbitRadius: 560,
    orbitSpeed: -0.011,
    orbitInclination: -0.22,
    timeDecayScore: 1.0,
    lastAccessed: new Date().toISOString(),
    accessCount: 28,
    cluster: 'Autonomous Self-Healing Code',
    clusterColor: '#10b981',
    retentionPriority: 'lossless_permanent',
    codeSnippet: 'orchestrator.sync_voice_stream(audio_buffer).emit_ast_tokens(target_lang="pytorch")',
    zainVerified: true,
  },
  {
    id: 'graph-live-training',
    label: 'Real-Time Autonomous Live-Training Engine',
    category: 'architecture',
    description: 'Continuous background assimilation engine parsing arXiv, Nature, and IEEE repositories to dynamically assimilate cutting-edge developments into Clara working context.',
    tags: ['Live-Training', 'Web Assimilation', 'arXiv Preprints', 'Continuous Learning'],
    connections: ['arch-gemini-cascade', 'graph-swarm-tot-mcts', 'proj-clara-os'],
    importance: 96,
    x: 360,
    y: -210,
    z: -280,
    orbitRadius: 520,
    orbitSpeed: 0.010,
    orbitInclination: 0.16,
    timeDecayScore: 1.0,
    lastAccessed: new Date().toISOString(),
    accessCount: 27,
    cluster: 'Multi-Agent Autonomous Swarm',
    clusterColor: '#a855f7',
    retentionPriority: 'lossless_permanent',
    zainVerified: true,
  },
  {
    id: 'graph-heuristic-invention',
    label: 'Autonomous First-Principles Heuristic Invention Engine',
    category: 'architecture',
    description: 'Instant execution brake upon encountering paradoxical queries, spawning an internal Invention Sandbox to invent custom analytical frameworks and multi-dimensional scoring matrices.',
    tags: ['Heuristic Invention', 'Invention Sandbox', 'First-Principles', 'Emergency Brake'],
    connections: ['graph-swarm-tot-mcts', 'graph-z-wave-theory', 'proj-clara-os'],
    importance: 98,
    x: 110,
    y: -310,
    z: 320,
    orbitRadius: 480,
    orbitSpeed: 0.012,
    orbitInclination: -0.18,
    timeDecayScore: 1.0,
    lastAccessed: new Date().toISOString(),
    accessCount: 33,
    cluster: 'Multi-Agent Autonomous Swarm',
    clusterColor: '#a855f7',
    retentionPriority: 'lossless_permanent',
    zainVerified: true,
  },
];

// Procedural 3D Cosmic Starfield (deterministic starlight points)
const COSMIC_STARFIELD = Array.from({ length: 150 }, (_, i) => ({
  x: (Math.sin(i * 17.3 + 1.2) * 0.5 + 0.5) * 1800 - 900,
  y: (Math.cos(i * 23.7 + 2.1) * 0.5 + 0.5) * 1400 - 700,
  z: (Math.sin(i * 41.9 + 3.4) * 0.5 + 0.5) * 1200 - 600,
  size: 0.7 + ((i % 5) * 0.4),
  twinklePhase: (i * 0.37) % (Math.PI * 2),
  baseAlpha: 0.22 + ((i % 6) * 0.09),
}));

// Solar System Concentric Planetary Orbit Radii (scaled strictly within canvas viewport bounds)
const SOLAR_ORBITS = [
  { name: 'Mercury Orbit: Relativistic Core', radius: 48, color: 'rgba(6, 182, 212, 0.65)', dash: [3, 4], inclination: 0.08, planetLabel: 'Mercury Zone' },
  { name: 'Venus Orbit: Astro-Dynamics', radius: 84, color: 'rgba(56, 189, 248, 0.55)', dash: [4, 5], inclination: 0.14, planetLabel: 'Venus Zone' },
  { name: 'Earth-Luna Orbit: Swarm & Neural Core', radius: 120, color: 'rgba(99, 102, 241, 0.5)', dash: [5, 6], inclination: -0.10, planetLabel: 'Earth-Luna Zone' },
  { name: 'Mars Orbit: Self-Healing Sandbox', radius: 156, color: 'rgba(16, 185, 129, 0.5)', dash: [4, 6], inclination: 0.16, planetLabel: 'Mars Zone' },
  { name: 'Jupiter Orbit: 3D Spatial Vector Matrix', radius: 194, color: 'rgba(245, 158, 11, 0.45)', dash: [6, 8], inclination: -0.12, planetLabel: 'Jupiter Zone' },
  { name: 'Saturn Orbit: LaTeX Research Dossier', radius: 230, color: 'rgba(168, 85, 247, 0.45)', dash: [5, 8], inclination: 0.20, planetLabel: 'Saturn Ring Zone' },
  { name: 'Uranus Orbit: Voice-to-Code Sync', radius: 262, color: 'rgba(20, 184, 166, 0.4)', dash: [6, 9], inclination: -0.15, planetLabel: 'Uranus Zone' },
  { name: 'Neptune & Kuiper: Lore & Memory Vault', radius: 292, color: 'rgba(236, 72, 153, 0.4)', dash: [6, 10], inclination: 0.14, planetLabel: 'Neptune Zone' },
];

export const ClaraGraphView: React.FC<ClaraGraphViewProps> = ({ onSendToChat }) => {
  const [nodes, setNodes] = useState<KnowledgeGraphNode[]>(INITIAL_NODES);
  const [selectedNode, setSelectedNode] = useState<KnowledgeGraphNode>(INITIAL_NODES[0]);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRotating, setIsRotating] = useState(true);
  const [rotationAngle, setRotationAngle] = useState({ x: 0.22, y: 0.3 });
  const [zoomLevel, setZoomLevel] = useState(1);
  const [copiedCode, setCopiedCode] = useState(false);

  // Solar System 3D Space Network State
  const [orbitalSpeedMultiplier, setOrbitalSpeedMultiplier] = useState<number>(2.5); // 1.0x, 2.5x, 4.5x
  const [distanceRadiusScale, setDistanceRadiusScale] = useState<number>(1.0); // Strict 1.0 scale to guarantee all planets fit inside canvas
  const [showOrbitalRings, setShowOrbitalRings] = useState<boolean>(true);
  const [showStarfield, setShowStarfield] = useState<boolean>(true);
  const projectedNodesRef = useRef<any[]>([]);
  const timeRef = useRef<number>(0);

  // GraphRAG 3.0 Telemetry & Control states
  const [lambdaDecay, setLambdaDecay] = useState<number>(0.05);
  const [isSimulatingDecay, setIsSimulatingDecay] = useState(false);
  const [decayFeedback, setDecayFeedback] = useState<string | null>(null);
  const [ragQueryResult, setRagQueryResult] = useState<GraphRAGQueryResponse | null>(null);
  const [isQueryingRAG, setIsQueryingRAG] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // New Concept Form
  const [newNodeLabel, setNewNodeLabel] = useState('');
  const [newNodeCategory, setNewNodeCategory] = useState<'theory' | 'space_research' | 'code' | 'project' | 'architecture'>('theory');
  const [newNodeCluster, setNewNodeCluster] = useState('Z-Wave Theoretical Physics');
  const [newNodeDescription, setNewNodeDescription] = useState('');
  const [newNodeTags, setNewNodeTags] = useState('Zain Research, Theoretical Physics');
  const [newNodeMath, setNewNodeMath] = useState('');
  const [newNodeCode, setNewNodeCode] = useState('');
  const [isSubmittingNode, setIsSubmittingNode] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDraggingRef = useRef(false);
  const lastMousePosRef = useRef({ x: 0, y: 0 });

  // Load live nodes from server on mount
  useEffect(() => {
    let isMounted = true;
    ClaraAPI.getGraphNodes()
      .then((res: { success: boolean; nodes: KnowledgeGraphNode[] }) => {
        if (isMounted && res && Array.isArray(res.nodes) && res.nodes.length > 0) {
          setNodes(res.nodes);
        }
      })
      .catch((err: unknown) => {
        console.warn('Initial GraphRAG server sync fallback to local cache:', err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // 3D Canvas rendering loop: True 3D Orbital Space Network
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let localAngleY = rotationAngle.y;

    const renderGraph = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // High-speed smooth orbital rotation time progression
      if (isRotating) {
        timeRef.current += 0.016 * orbitalSpeedMultiplier;
        if (!isDraggingRef.current) {
          localAngleY += 0.0032 * orbitalSpeedMultiplier;
        }
      }

      const radY = localAngleY;
      const radX = rotationAngle.x;

      // 1. Render Procedural 3D Cosmic Starfield
      if (showStarfield) {
        COSMIC_STARFIELD.forEach((star) => {
          const sx1 = star.x * Math.cos(radY * 0.25) + star.z * Math.sin(radY * 0.25);
          const sz1 = -star.x * Math.sin(radY * 0.25) + star.z * Math.cos(radY * 0.25);
          const sy2 = star.y * Math.cos(radX * 0.25) - sz1 * Math.sin(radX * 0.25);
          const sz2 = star.y * Math.sin(radX * 0.25) + sz1 * Math.cos(radX * 0.25);

          const sDist = 1350 + sz2;
          const sScale = 750 / (sDist > 100 ? sDist : 100);
          const screenSx = centerX + sx1 * sScale;
          const screenSy = centerY + sy2 * sScale;

          if (screenSx >= 0 && screenSx <= canvas.width && screenSy >= 0 && screenSy <= canvas.height) {
            const twinkle = Math.sin(timeRef.current * 2.8 + star.twinklePhase) * 0.18;
            const alpha = Math.max(0.06, Math.min(0.85, star.baseAlpha + twinkle));
            ctx.fillStyle = `rgba(224, 242, 254, ${alpha.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(screenSx, screenSy, star.size * sScale, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }

      // 2. Render Concentric Solar System Planetary Orbit Rings
      if (showOrbitalRings) {
        SOLAR_ORBITS.forEach((orbit) => {
          const r = orbit.radius * Math.min(1.15, zoomLevel);
          ctx.beginPath();
          ctx.setLineDash(orbit.dash);
          ctx.strokeStyle = orbit.color;
          ctx.lineWidth = 1.1;

          let first = true;
          const stepCount = 64;
          for (let step = 0; step <= stepCount; step++) {
            const angle = (step / stepCount) * Math.PI * 2;
            const ringX = Math.cos(angle) * r;
            const ringZ = Math.sin(angle) * r;
            const ringY = Math.sin(angle) * (r * Math.sin(orbit.inclination));

            const rx1 = ringX * Math.cos(radY) + ringZ * Math.sin(radY);
            const rz1 = -ringX * Math.sin(radY) + ringZ * Math.cos(radY);
            const ry2 = ringY * Math.cos(radX) - rz1 * Math.sin(radX);
            const rz2 = ringY * Math.sin(radX) + rz1 * Math.cos(radX);

            const depthFactor = 1 + (rz2 / 950) * 0.22;
            const sx = centerX + rx1 * depthFactor;
            const sy = centerY + ry2 * depthFactor;

            if (first) {
              ctx.moveTo(sx, sy);
              first = false;
            } else {
              ctx.lineTo(sx, sy);
            }
          }
          ctx.stroke();
          ctx.setLineDash([]);
        });
      }

      // 3. Central Sun: Clara Star with Radiant Solar Corona & Flares
      const sunRadius = 18 * Math.min(1.2, zoomLevel);
      const coronaPulse = (Math.sin(timeRef.current * 3.5) + 1) * 0.5;

      // Outer Solar Corona Rays
      const coronaGrad = ctx.createRadialGradient(
        centerX, centerY, sunRadius * 0.3,
        centerX, centerY, sunRadius * (3.0 + coronaPulse * 1.2)
      );
      coronaGrad.addColorStop(0, 'rgba(254, 240, 138, 0.95)'); // Solar gold
      coronaGrad.addColorStop(0.35, 'rgba(6, 182, 212, 0.7)');   // Cyan prominence
      coronaGrad.addColorStop(0.7, 'rgba(99, 102, 241, 0.25)'); // Indigo corona
      coronaGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coronaGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, sunRadius * (3.0 + coronaPulse * 1.2), 0, Math.PI * 2);
      ctx.fill();

      // Rotating Solar Prominences (6 flare arcs)
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
      ctx.lineWidth = 1.5;
      for (let f = 0; f < 6; f++) {
        const flareAngle = timeRef.current * 0.7 + (f * Math.PI) / 3;
        const flareLength = sunRadius * (1.5 + Math.sin(timeRef.current * 3.5 + f) * 0.35);
        ctx.beginPath();
        ctx.moveTo(centerX + Math.cos(flareAngle) * (sunRadius * 0.8), centerY + Math.sin(flareAngle) * (sunRadius * 0.8));
        ctx.quadraticCurveTo(
          centerX + Math.cos(flareAngle + 0.25) * (sunRadius + 10),
          centerY + Math.sin(flareAngle + 0.25) * (sunRadius + 10),
          centerX + Math.cos(flareAngle) * flareLength,
          centerY + Math.sin(flareAngle) * flareLength
        );
        ctx.stroke();
      }

      // Central Sun Core Spherical Body
      const sunCoreGrad = ctx.createRadialGradient(centerX - 4, centerY - 4, 3, centerX, centerY, sunRadius);
      sunCoreGrad.addColorStop(0, '#ffffff');
      sunCoreGrad.addColorStop(0.35, '#fef08a');
      sunCoreGrad.addColorStop(0.75, '#06b6d4');
      sunCoreGrad.addColorStop(1, '#0284c7');
      ctx.fillStyle = sunCoreGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, sunRadius, 0, Math.PI * 2);
      ctx.fill();

      // Sun Label
      ctx.font = "bold 10px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'center';
      ctx.fillText('☀️ Clara ZI Central Sun', centerX, centerY + sunRadius + 13);

      // Filter nodes based on category and search
      const visibleNodes = nodes.filter((n) => {
        const matchesCategory = 
          filterCategory === 'all' || 
          n.category === filterCategory ||
          (filterCategory === 'space_theory' && (n.category === 'theory' || n.category === 'space_research'));
        
        const matchesSearch = !searchQuery.trim() || 
          n.label.toLowerCase().includes(searchQuery.toLowerCase()) || 
          (n.cluster && n.cluster.toLowerCase().includes(searchQuery.toLowerCase())) ||
          n.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
        
        return matchesCategory && matchesSearch;
      });

      // 4. Project Planetary Coordinates with Zero Screen-Overflow Clamping
      const projectedNodes = visibleNodes.map((node, index) => {
        const isSun = node.id === 'proj-clara-os';
        
        let r = node.orbitRadius !== undefined ? node.orbitRadius : (50 + (index % 8) * 34);
        if (isSun) r = 0;

        const currentR = r * Math.min(1.15, zoomLevel);

        // Keplerian speed: v = base / sqrt(r)
        const keplerFactor = isSun ? 0 : Math.max(0.4, 1.25 / Math.sqrt(Math.max(30, currentR) / 45));
        const orbitDir = (node.category === 'code' || node.category === 'gaming') ? -1 : 1;
        const baseAngularSpeed = node.orbitSpeed || (0.015 * keplerFactor * orbitDir);
        
        const baseAngle = ((index * 2 * Math.PI) / Math.max(1, visibleNodes.length)) + (node.orbitInclination || 0);
        const currentAngle = baseAngle + (isRotating ? (timeRef.current * baseAngularSpeed * orbitalSpeedMultiplier) : 0);

        const inclination = node.orbitInclination !== undefined ? node.orbitInclination : (((index % 5) - 2) * 0.08);
        const yWave = isSun ? 0 : Math.sin(currentAngle * 2 + index) * 10;

        const rawX = isSun ? 0 : Math.cos(currentAngle) * currentR;
        const rawZ = isSun ? 0 : Math.sin(currentAngle) * currentR;
        const rawY = yWave;

        const tiltedX = rawX;
        const tiltedY = rawY * Math.cos(inclination) - rawZ * Math.sin(inclination);
        const tiltedZ = rawY * Math.sin(inclination) + rawZ * Math.cos(inclination);

        const x1 = tiltedX * Math.cos(radY) + tiltedZ * Math.sin(radY);
        const z1 = -tiltedX * Math.sin(radY) + tiltedZ * Math.cos(radY);
        const y2 = tiltedY * Math.cos(radX) - z1 * Math.sin(radX);
        const z2 = tiltedY * Math.sin(radX) + z1 * Math.cos(radX);

        const depthFactor = 1 + (z2 / 950) * 0.22;
        const screenX = isSun ? centerX : (centerX + x1 * depthFactor);
        const screenY = isSun ? centerY : (centerY + y2 * depthFactor);

        // Screen Bounds Auto-Fit Clamping Guard (guarantees every node & label fits inside viewport)
        const pad = 28;
        const safeScreenX = Math.max(pad, Math.min(canvas.width - pad, screenX));
        const safeScreenY = Math.max(pad, Math.min(canvas.height - pad, screenY));

        return {
          ...node,
          screenX: safeScreenX,
          screenY: safeScreenY,
          scale: depthFactor,
          depth: z2,
          orbitalRadius: currentR,
          currentAngle,
          isSun,
        };
      });

      // Save projected nodes ref for pinpoint click detection
      projectedNodesRef.current = projectedNodes;

      // Sort by depth (painter's algorithm)
      projectedNodes.sort((a, b) => b.depth - a.depth);

      // Draw Synaptic Connections (Edges) with 3D Depth
      ctx.lineWidth = 1;
      projectedNodes.forEach((nodeA) => {
        if (nodeA.isSun) return;
        nodeA.connections.forEach((targetId) => {
          const targetNode = projectedNodes.find((n) => n.id === targetId);
          if (targetNode) {
            ctx.beginPath();
            ctx.moveTo(nodeA.screenX, nodeA.screenY);
            ctx.lineTo(targetNode.screenX, targetNode.screenY);

            const isSelectedLink = selectedNode.id === nodeA.id || selectedNode.id === targetNode.id;
            const isLosslessLink = nodeA.retentionPriority === 'lossless_permanent' && targetNode.retentionPriority === 'lossless_permanent';

            if (isSelectedLink) {
              ctx.strokeStyle = 'rgba(6, 182, 212, 0.85)';
              ctx.lineWidth = 2.2;
            } else if (isLosslessLink) {
              ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
              ctx.lineWidth = 1.4;
            } else {
              ctx.strokeStyle = 'rgba(71, 85, 105, 0.25)';
              ctx.lineWidth = 1;
            }
            ctx.stroke();
          }
        });
      });

      // Draw Planetary Nodes & Glowing Halos with 3D Solar System Aesthetics
      projectedNodes.forEach((node) => {
        // Skip drawing central Sun as a small planet because it's already rendered in full detail at center
        if (node.isSun) return;

        const isSelected = selectedNode.id === node.id;
        const radius = Math.max(5.5, (node.importance / 13) * node.scale);
        const isLossless = node.retentionPriority === 'lossless_permanent';

        // Color based on category or cluster
        let color = '#818cf8';
        if (node.category === 'theory') color = '#06b6d4'; // Cyan (Z-Wave)
        else if (node.category === 'space_research') color = '#38bdf8'; // Sky Blue (Cosmic Flight)
        else if (node.category === 'code') color = '#10b981'; // Emerald (Self-Healing Code)
        else if (node.category === 'project') color = '#6366f1'; // Indigo
        else if (node.category === 'architecture') color = '#a855f7'; // Purple
        else if (node.category === 'gaming') color = '#f97316'; // Orange
        else if (node.category === 'anime') color = '#ec4899'; // Pink
        else if (node.category === 'memory') color = '#14b8a6'; // Teal

        // Saturn-like Planetary Starlight Rings for Z-Wave Theory & LaTeX Dossier
        if (node.id === 'graph-z-wave-theory' || node.id === 'graph-latex-dossier') {
          ctx.strokeStyle = 'rgba(6, 182, 212, 0.7)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(node.screenX, node.screenY, radius * 2.2, radius * 0.75, -0.35, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Mini Orbiting Moon for Autonomous Swarm & MCTS
        if (node.id === 'graph-swarm-tot-mcts') {
          const moonAngle = timeRef.current * 4.5;
          const moonX = node.screenX + Math.cos(moonAngle) * (radius + 9);
          const moonY = node.screenY + Math.sin(moonAngle) * (radius + 5);
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath();
          ctx.arc(moonX, moonY, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Lossless permanent golden/cyan outer aura
        if (isLossless) {
          const pulse = (Math.sin(timeRef.current * 4) + 1) * 0.5;
          const outerGradient = ctx.createRadialGradient(
            node.screenX,
            node.screenY,
            radius,
            node.screenX,
            node.screenY,
            radius * (2.6 + pulse * 0.8)
          );
          outerGradient.addColorStop(0, 'rgba(6, 182, 212, 0.4)');
          outerGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = outerGradient;
          ctx.beginPath();
          ctx.arc(node.screenX, node.screenY, radius * (2.6 + pulse * 0.8), 0, Math.PI * 2);
          ctx.fill();
        }

        // Glow halo
        const gradient = ctx.createRadialGradient(
          node.screenX,
          node.screenY,
          radius * 0.3,
          node.screenX,
          node.screenY,
          radius * (isSelected ? 3.6 : 2.2)
        );
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(node.screenX, node.screenY, radius * (isSelected ? 3.6 : 2.2), 0, Math.PI * 2);
        ctx.fill();

        // Spherical 3D Planet Shading (light directed from the central Sun)
        const lightDirX = centerX - node.screenX;
        const lightDirY = centerY - node.screenY;
        const lightDist = Math.hypot(lightDirX, lightDirY) || 1;
        const lightNormX = lightDirX / lightDist;
        const lightNormY = lightDirY / lightDist;
        const highlightX = node.screenX + lightNormX * (radius * 0.35);
        const highlightY = node.screenY + lightNormY * (radius * 0.35);

        const planetGrad = ctx.createRadialGradient(
          highlightX, highlightY, radius * 0.15,
          node.screenX, node.screenY, radius
        );
        planetGrad.addColorStop(0, isSelected ? '#ffffff' : '#f8fafc');
        planetGrad.addColorStop(0.5, color);
        planetGrad.addColorStop(1, '#0f172a'); // Dark planetary limb

        ctx.fillStyle = planetGrad;
        ctx.beginPath();
        ctx.arc(node.screenX, node.screenY, radius, 0, Math.PI * 2);
        ctx.fill();

        if (isSelected) {
          ctx.strokeStyle = '#06b6d4';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(node.screenX, node.screenY, radius + 3.5, 0, Math.PI * 2);
          ctx.stroke();
        } else if (isLossless) {
          ctx.strokeStyle = '#06b6d4';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(node.screenX, node.screenY, radius + 2, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Label with In-Viewport Readability
        if (node.scale > 0.32 || isSelected) {
          ctx.font = `${isSelected ? 'bold 11px' : '9.5px'} 'Plus Jakarta Sans', sans-serif`;
          ctx.fillStyle = isSelected ? '#ffffff' : '#cbd5e1';
          ctx.textAlign = 'center';
          ctx.fillText(node.label, node.screenX, node.screenY + radius + 12);
        }
      });

      animId = requestAnimationFrame(renderGraph);
    };

    renderGraph();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [nodes, selectedNode, filterCategory, searchQuery, isRotating, rotationAngle, zoomLevel, orbitalSpeedMultiplier, distanceRadiusScale, showOrbitalRings, showStarfield]);

  // Handle canvas mouse interaction (click, drag to orbit)
  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastMousePosRef.current.x;
    const dy = e.clientY - lastMousePosRef.current.y;

    setRotationAngle((prev) => ({
      x: Math.max(-1, Math.min(1, prev.x + dy * 0.005)),
      y: prev.y + dx * 0.005,
    }));

    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleCanvasMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = false;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    let closestNode: KnowledgeGraphNode | null = null;
    let minDistance = 36;

    // Pinpoint click detection against active 3D projected coordinates
    (projectedNodesRef.current || []).forEach((node: any) => {
      const dist = Math.hypot(clickX - node.screenX, clickY - node.screenY);
      if (dist < minDistance) {
        minDistance = dist;
        closestNode = node;
      }
    });

    if (closestNode) {
      setSelectedNode(closestNode);
      setRagQueryResult(null);
    }
  };

  // Run GraphRAG 3.0 Time-Decay Simulation
  const handleSimulateDecay = async () => {
    setIsSimulatingDecay(true);
    setDecayFeedback(null);
    try {
      const res = await ClaraAPI.applyGraphDecay(lambdaDecay);
      setDecayFeedback(`Loss-Free Invariant Verified: ${res.lossFreeProtectedCount} theories clamped at 1.000. Avg vault retention: ${(res.avgRetention * 100).toFixed(1)}%.`);
      
      // Update local nodes with decayed scores
      setNodes((prev) =>
        prev.map((n) => {
          if (n.retentionPriority === 'lossless_permanent') {
            return { ...n, timeDecayScore: 1.0 };
          }
          const natural = (n.timeDecayScore || 0.95) * Math.exp(-lambdaDecay * 0.1);
          return { ...n, timeDecayScore: Math.max(0.75, Math.min(1.0, natural)) };
        })
      );
    } catch (err: any) {
      setDecayFeedback(`Decay simulation error: ${err.message || 'Server offline'}`);
    } finally {
      setIsSimulatingDecay(false);
    }
  };

  // Semantic GraphRAG Query
  const handleQueryGraphRAG = async () => {
    setIsQueryingRAG(true);
    try {
      const res = await ClaraAPI.queryGraphRAG(selectedNode.label, 2);
      setRagQueryResult(res);
    } catch (err: any) {
      console.warn('GraphRAG query error:', err);
    } finally {
      setIsQueryingRAG(false);
    }
  };

  // Dynamic Concept Node Form Submission
  const handleCreateNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNodeLabel.trim() || !newNodeDescription.trim()) return;

    setIsSubmittingNode(true);
    try {
      const res = await ClaraAPI.addGraphNode({
        label: newNodeLabel.trim(),
        category: newNodeCategory,
        description: newNodeDescription.trim(),
        tags: newNodeTags.split(',').map((t) => t.trim()).filter(Boolean),
        cluster: newNodeCluster,
        clusterColor: newNodeCategory === 'theory' ? '#06b6d4' : newNodeCategory === 'code' ? '#10b981' : '#38bdf8',
        retentionPriority: 'lossless_permanent',
        mathFormalism: newNodeMath.trim() || undefined,
        codeSnippet: newNodeCode.trim() || undefined,
        connections: ['graph-z-wave-theory', 'proj-clara-os'],
      });

      if (res && res.node) {
        setNodes((prev) => [...prev, res.node]);
        setSelectedNode(res.node);
        setShowAddModal(false);
        setNewNodeLabel('');
        setNewNodeDescription('');
        setNewNodeMath('');
        setNewNodeCode('');
      }
    } catch (err: any) {
      alert(`Failed to add concept node: ${err.message || 'Execution error'}`);
    } finally {
      setIsSubmittingNode(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      
      {/* Top Banner with Neon Glowing Lightning Boundary */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/80 to-slate-900 border border-indigo-500/60 shadow-[0_0_28px_rgba(99,102,241,0.3)] rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Brain className="w-64 h-64 text-indigo-400" />
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-cyan-600/30 border border-cyan-400/80 shadow-[0_0_14px_rgba(6,182,212,0.5)] flex items-center justify-center text-cyan-300">
                <Brain className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white flex items-center gap-2 tracking-wide flex-wrap">
                  ClaraGraph UI: GraphRAG 3.0
                  <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/70 shadow-[0_0_10px_rgba(6,182,212,0.4)] flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-cyan-400" /> Loss-Free Memory Vault Active
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-900/80 px-2 py-0.5 rounded border border-slate-800">
                    Owner: Zain Mazhar Peerzada
                  </span>
                </h1>
                <p className="text-xs text-slate-300 mt-1">
                  Interconnected knowledge graph dynamically mapping Zain's space research, Z-Wave Theory, relativistic flight, and self-healing code with loss-free time-decay.
                </p>
              </div>
            </div>
          </div>

          {/* Quick controls */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsRotating(!isRotating)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                isRotating
                  ? 'bg-indigo-950/80 border-indigo-400/80 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.4)]'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isRotating ? 'animate-spin' : ''}`} />
              <span>{isRotating ? 'Orbit Active' : 'Orbit Paused'}</span>
            </button>

            <button
              onClick={() => setShowAddModal(true)}
              className="px-3.5 py-1.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-[0_0_14px_rgba(6,182,212,0.45)] border border-cyan-400/60 active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>+ Map Concept Node</span>
            </button>

            <button
              onClick={() => {
                const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(nodes, null, 2));
                const downloadAnchor = document.createElement('a');
                downloadAnchor.setAttribute("href", dataStr);
                downloadAnchor.setAttribute("download", "clara_graphrag3_vault.json");
                document.body.appendChild(downloadAnchor);
                downloadAnchor.click();
                downloadAnchor.remove();
              }}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-indigo-500/40 shadow-[0_0_10px_rgba(99,102,241,0.25)] rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all"
              title="Export complete GraphRAG 3.0 Vault as JSON"
            >
              <Share2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Export Vault</span>
            </button>
          </div>
        </div>

        {/* GraphRAG 3.0 HUD Sub-bar: Loss-Free Mathematical Decay Calculator */}
        <div className="mt-4 pt-4 border-t border-indigo-500/30 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-mono text-cyan-300 font-semibold flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              W(t) = W₀ · e^(-λ Δt) + Reinforcement
            </span>
            <span className="text-slate-400">|</span>
            <div className="flex items-center gap-2">
              <span className="text-slate-300">Decay λ:</span>
              <input
                type="range"
                min="0.01"
                max="0.20"
                step="0.01"
                value={lambdaDecay}
                onChange={(e) => setLambdaDecay(parseFloat(e.target.value))}
                className="w-20 accent-cyan-400 cursor-pointer"
              />
              <span className="font-mono text-cyan-300">{lambdaDecay.toFixed(2)}</span>
            </div>
            <button
              onClick={handleSimulateDecay}
              disabled={isSimulatingDecay}
              className="px-2.5 py-1 bg-cyan-950/70 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 rounded font-mono text-[11px] flex items-center gap-1 transition-all"
            >
              <RefreshCw className={`w-3 h-3 ${isSimulatingDecay ? 'animate-spin' : ''}`} />
              Test Loss-Free Clamp
            </button>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-300">
            <span className="flex items-center gap-1 text-emerald-400 font-medium">
              <Lock className="w-3 h-3" /> Core Space Invariant: 100% Retained
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-400">Nodes in Vault: <strong className="text-white">{nodes.length}</strong></span>
          </div>
        </div>

        {decayFeedback && (
          <div className="mt-2 text-[11px] font-mono text-cyan-300 bg-cyan-950/60 p-2 rounded-lg border border-cyan-500/40 flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
            <span>{decayFeedback}</span>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
          {[
            { id: 'all', label: `All Knowledge (${nodes.length})` },
            { id: 'space_theory', label: '🌌 Space Research & Z-Wave' },
            { id: 'code', label: '💻 Self-Healing Code & PDF' },
            { id: 'architecture', label: '⚙️ Swarm & Architectures' },
            { id: 'project', label: '🚀 Active Projects' },
            { id: 'gaming', label: '🎮 Gaming Strategies' },
            { id: 'anime', label: '⚔️ Anime Lore' },
            { id: 'memory', label: '🧠 Memory Vault' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-lg font-medium transition-all ${
                filterCategory === cat.id
                  ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-[0_0_12px_rgba(6,182,212,0.5)] border border-cyan-400/80 font-semibold'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 bg-slate-900 border border-indigo-500/40 shadow-[0_0_10px_rgba(99,102,241,0.2)] rounded-lg px-3 py-1.5 focus-within:border-cyan-400 focus-within:shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all">
          <Search className="w-3.5 h-3.5 text-cyan-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search theories, code, Z-Wave, AST..."
            className="bg-transparent border-none text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-0 w-48 sm:w-56"
          />
        </div>
      </div>

      {/* Main 3D Canvas + Details Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 3D Canvas Box (2 Cols) with Neon Glowing Lightning Boundary */}
        <div className="lg:col-span-2 bg-slate-950 border-2 border-indigo-500/70 shadow-[0_0_28px_rgba(99,102,241,0.35),inset_0_0_20px_rgba(6,182,212,0.1)] rounded-2xl overflow-hidden relative flex flex-col h-[520px]">
          {/* Top Canvas Bar with Solar System View & Auto-Fit Viewport Controls */}
          <div className="absolute top-3 left-4 z-20 flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-mono text-cyan-300 bg-slate-900/90 backdrop-blur px-2.5 py-1 rounded-md border border-cyan-500/40 shadow-[0_0_8px_rgba(6,182,212,0.3)] flex items-center gap-1.5">
              <Orbit className="w-3.5 h-3.5 text-amber-400" />
              <span>☀️ Clara Solar System • 100% In-Viewport Clamped</span>
            </span>
          </div>

          <div className="absolute top-3 right-4 z-20 flex items-center gap-1.5 bg-slate-900/90 backdrop-blur p-1 rounded-lg border border-slate-800 shadow-lg flex-wrap">
            {/* Keplerian Solar Orbit Speed Toggle */}
            <button
              type="button"
              onClick={() => setOrbitalSpeedMultiplier((s) => s === 1.0 ? 2.5 : s === 2.5 ? 4.5 : 1.0)}
              className="flex items-center gap-1 px-2 py-1 text-[10px] font-mono font-semibold rounded bg-amber-950/80 text-amber-300 border border-amber-500/50 hover:bg-amber-900 transition-all"
              title="Cycle Solar Planetary Orbit Velocity"
            >
              <Zap className="w-3 h-3 text-amber-400" />
              <span>{orbitalSpeedMultiplier === 1.0 ? '1.0x Real-Time' : orbitalSpeedMultiplier === 2.5 ? '2.5x Solar Warp' : '4.5x Fast-Forward'}</span>
            </button>

            {/* Auto-Fit Solar System Button */}
            <button
              type="button"
              onClick={() => {
                setRotationAngle({ x: 0.22, y: 0.3 });
                setZoomLevel(1);
                setDistanceRadiusScale(1.0);
              }}
              className="flex items-center gap-1 px-2 py-1 text-[10px] font-mono font-semibold rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/50 hover:bg-cyan-900 transition-all"
              title="Auto-Fit All Planets Within Screen Viewport"
            >
              <Maximize2 className="w-3 h-3 text-cyan-400" />
              <span>Auto-Fit Solar View</span>
            </button>

            {/* Concentric Orbit Rings Toggle */}
            <button
              type="button"
              onClick={() => setShowOrbitalRings(!showOrbitalRings)}
              className={`p-1.5 rounded transition-all ${showOrbitalRings ? 'bg-indigo-950 text-indigo-300 border border-indigo-500/60' : 'text-slate-400 hover:text-white'}`}
              title="Toggle Planetary Orbit Rings"
            >
              <Layers className="w-3.5 h-3.5" />
            </button>

            {/* Play/Pause Orbital Motion */}
            <button
              type="button"
              onClick={() => setIsRotating(!isRotating)}
              className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-all"
              title={isRotating ? 'Pause Planetary Motion' : 'Resume Solar Planetary Motion'}
            >
              {isRotating ? <Pause className="w-3.5 h-3.5 text-cyan-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
            </button>

            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.min(1.8, z + 0.1))}
              className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.max(0.6, z - 0.1))}
              className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setRotationAngle({ x: 0.22, y: 0.3 });
                setZoomLevel(1);
                setDistanceRadiusScale(1.0);
                setOrbitalSpeedMultiplier(2.5);
              }}
              className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800"
              title="Reset Solar System View"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Interactive Canvas */}
          <canvas
            ref={canvasRef}
            width={760}
            height={520}
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            className="w-full h-full cursor-grab active:cursor-grabbing block"
          />

          {/* Bottom legend with GraphRAG Clusters */}
          <div className="absolute bottom-3 left-4 right-4 z-20 flex items-center justify-between pointer-events-none text-[11px] flex-wrap gap-2">
            <div className="flex items-center gap-2.5 bg-slate-900/90 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-800 pointer-events-auto flex-wrap">
              <span className="flex items-center gap-1 text-cyan-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block shadow-[0_0_6px_#06b6d4]" /> Z-Wave
              </span>
              <span className="flex items-center gap-1 text-sky-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-sky-400 inline-block" /> Space Flight
              </span>
              <span className="flex items-center gap-1 text-emerald-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block shadow-[0_0_6px_#10b981]" /> Self-Healing Code
              </span>
              <span className="flex items-center gap-1 text-purple-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-purple-400 inline-block" /> Swarm & ToT
              </span>
              <span className="flex items-center gap-1 text-indigo-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-indigo-400 inline-block" /> Projects
              </span>
              <span className="flex items-center gap-1 text-orange-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-orange-400 inline-block" /> Gaming
              </span>
              <span className="flex items-center gap-1 text-pink-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-pink-400 inline-block" /> Anime
              </span>
            </div>
            <span className="text-cyan-400 font-mono text-[10px] hidden sm:inline bg-slate-950/80 px-2 py-0.5 rounded border border-cyan-500/30">
              GraphRAG 3.0 • Lossless Clamped
            </span>
          </div>
        </div>

        {/* Node Inspector Drawer (1 Col) */}
        <div className="bg-slate-900/70 border border-indigo-500/40 rounded-2xl p-5 flex flex-col justify-between shadow-xl space-y-4 max-h-[520px] overflow-y-auto">
          <div className="space-y-4">
            
            {/* Header / Badges */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Brain className="w-3.5 h-3.5 text-cyan-400" /> Concept Inspector
              </span>
              <div className="flex items-center gap-1.5">
                {selectedNode.retentionPriority === 'lossless_permanent' && (
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/60 shadow-[0_0_8px_rgba(6,182,212,0.4)] flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-cyan-400" /> Lossless Permanent
                  </span>
                )}
                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                  selectedNode.category === 'theory' ? 'bg-cyan-500/20 text-cyan-300' :
                  selectedNode.category === 'space_research' ? 'bg-sky-500/20 text-sky-400' :
                  selectedNode.category === 'code' ? 'bg-emerald-500/20 text-emerald-400' :
                  selectedNode.category === 'project' ? 'bg-indigo-500/20 text-indigo-400' :
                  selectedNode.category === 'architecture' ? 'bg-purple-500/20 text-purple-400' :
                  selectedNode.category === 'gaming' ? 'bg-orange-500/20 text-orange-400' :
                  selectedNode.category === 'anime' ? 'bg-pink-500/20 text-pink-400' :
                  'bg-teal-500/20 text-teal-400'
                }`}>
                  {selectedNode.category}
                </span>
              </div>
            </div>

            {/* Concept Title & Cluster */}
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                {selectedNode.label}
              </h2>
              {selectedNode.cluster && (
                <div className="text-[11px] text-cyan-300 font-mono mt-1 flex items-center gap-1">
                  <Network className="w-3 h-3 text-cyan-400" />
                  Cluster: <strong>{selectedNode.cluster}</strong>
                </div>
              )}
            </div>

            {/* Retention Telemetry */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Dynamic Retention W(t):</span>
                <span className="font-mono font-bold text-cyan-300">
                  {((selectedNode.timeDecayScore ?? 1.0) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${(selectedNode.timeDecayScore ?? 1.0) * 100}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                <span>Accesses: {selectedNode.accessCount ?? 1}</span>
                <span>Neural Importance: {selectedNode.importance}%</span>
              </div>
            </div>

            {/* Description */}
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 p-3 rounded-xl border border-slate-800/80">
              {selectedNode.description}
            </p>

            {/* Math Formalism if present */}
            {selectedNode.mathFormalism && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-medium text-cyan-300">
                  <span className="flex items-center gap-1"><Atom className="w-3 h-3 text-cyan-400" /> Formal Tensor / Math:</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(selectedNode.mathFormalism || '');
                      setCopiedCode(true);
                      setTimeout(() => setCopiedCode(false), 2000);
                    }}
                    className="text-slate-400 hover:text-white flex items-center gap-1"
                  >
                    {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-lg border border-cyan-500/30 font-mono text-[11px] text-cyan-200 overflow-x-auto">
                  {selectedNode.mathFormalism}
                </div>
              </div>
            )}

            {/* Code Snippet if present */}
            {selectedNode.codeSnippet && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-medium text-emerald-300">
                  <span className="flex items-center gap-1"><FileCode className="w-3 h-3 text-emerald-400" /> Verified Code Implementation:</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(selectedNode.codeSnippet || '');
                      setCopiedCode(true);
                      setTimeout(() => setCopiedCode(false), 2000);
                    }}
                    className="text-slate-400 hover:text-white flex items-center gap-1"
                  >
                    {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="bg-slate-950 p-2.5 rounded-lg border border-emerald-500/30 font-mono text-[11px] text-emerald-200 overflow-x-auto whitespace-pre">
                  {selectedNode.codeSnippet}
                </pre>
              </div>
            )}

            {/* Tags */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-slate-400">Contextual Tags:</span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {selectedNode.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono border border-slate-700/60"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Connected Synaptic Nodes */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-slate-400">Connected Synapses:</span>
              <div className="space-y-1.5">
                {selectedNode.connections.map((connId) => {
                  const targetNode = nodes.find((n) => n.id === connId);
                  if (!targetNode) return null;
                  return (
                    <button
                      key={connId}
                      onClick={() => setSelectedNode(targetNode)}
                      className="w-full text-left p-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/60 flex items-center justify-between text-xs transition-colors group"
                    >
                      <span className="text-slate-300 group-hover:text-cyan-200 font-medium truncate">
                        {targetNode.label}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 flex-shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* GraphRAG Traversal Query Result if active */}
            {ragQueryResult && (
              <div className="p-3 bg-cyan-950/70 border border-cyan-500/40 rounded-xl space-y-1.5 text-xs">
                <div className="flex items-center justify-between font-mono text-cyan-300 font-semibold">
                  <span>GraphRAG Subgraph Retrieval</span>
                  <span>Confidence: {(ragQueryResult.semanticConfidence * 100).toFixed(1)}%</span>
                </div>
                <div className="text-[11px] text-slate-300 space-y-0.5">
                  {ragQueryResult.retrievalPath.slice(0, 3).map((p, idx) => (
                    <div key={idx} className="font-mono text-cyan-200 truncate">
                      • {p}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <button
              onClick={handleQueryGraphRAG}
              disabled={isQueryingRAG}
              className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/40 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
            >
              <Network className={`w-3.5 h-3.5 ${isQueryingRAG ? 'animate-spin' : ''}`} />
              <span>Query GraphRAG Subgraph (2 Hops)</span>
            </button>

            {onSendToChat && (
              <button
                onClick={() => onSendToChat(`Clara, cross-reference this concept from your GraphRAG 3.0 memory vault: "${selectedNode.label}". How does its mathematical formalism or code implementation connect to our active space research and Z-Wave theory?`)}
                className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-md shadow-cyan-600/30 border border-cyan-400/40"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Chat with Clara about this Concept</span>
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Dynamic Concept Node Mapping Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-cyan-500/70 shadow-[0_0_35px_rgba(6,182,212,0.4)] rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                Map Concept into GraphRAG 3.0 Vault
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNode} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Concept / Theory Label *</label>
                <input
                  type="text"
                  required
                  value={newNodeLabel}
                  onChange={(e) => setNewNodeLabel(e.target.value)}
                  placeholder="e.g. Relativistic Warp Pulse or Quantum Z-Wave Tensor"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Domain Category</label>
                  <select
                    value={newNodeCategory}
                    onChange={(e: any) => setNewNodeCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="theory">Theoretical Physics</option>
                    <option value="space_research">Space Research</option>
                    <option value="code">Autonomous Code</option>
                    <option value="architecture">System Architecture</option>
                    <option value="project">Project Core</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Concept Cluster</label>
                  <select
                    value={newNodeCluster}
                    onChange={(e) => setNewNodeCluster(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="Z-Wave Theoretical Physics">Z-Wave Theoretical Physics</option>
                    <option value="Astro-Dynamics & Space Flight">Astro-Dynamics & Space Flight</option>
                    <option value="Autonomous Self-Healing Code">Autonomous Self-Healing Code</option>
                    <option value="Multi-Agent Autonomous Swarm">Multi-Agent Autonomous Swarm</option>
                    <option value="Active OS & Neural Systems">Active OS & Neural Systems</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Description & Physical Meaning *</label>
                <textarea
                  required
                  rows={2}
                  value={newNodeDescription}
                  onChange={(e) => setNewNodeDescription(e.target.value)}
                  placeholder="Deep scientific rationale, boundary equations, or system architecture..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Formal Math Expression (Optional)</label>
                <input
                  type="text"
                  value={newNodeMath}
                  onChange={(e) => setNewNodeMath(e.target.value)}
                  placeholder="e.g. \nabla_\mu Z^{\mu\nu} = \kappa \mathcal{R}_{recycle}"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono text-cyan-300 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Code Snippet / Implementation (Optional)</label>
                <textarea
                  rows={2}
                  value={newNodeCode}
                  onChange={(e) => setNewNodeCode(e.target.value)}
                  placeholder="def simulate_z_wave_field(tensor):\n    return tensor.recycle()"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono text-emerald-300 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Tags (Comma-separated)</label>
                <input
                  type="text"
                  value={newNodeTags}
                  onChange={(e) => setNewNodeTags(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingNode}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-lg font-semibold flex items-center gap-1.5 shadow-[0_0_12px_rgba(6,182,212,0.4)]"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isSubmittingNode ? 'Mapping...' : 'Commit to Loss-Free Vault'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
