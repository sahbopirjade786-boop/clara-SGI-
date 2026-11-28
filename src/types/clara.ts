export type PersonaType = 'mentor' | 'companion' | 'scientist' | 'executive';
export type LanguageCode = 'en' | 'hi' | 'mr' | 'hinglish';

export interface ImageAttachmentData {
  base64: string;
  mimeType: string;
  fileName?: string;
  previewUrl?: string;
}

export interface AudioVoiceNoteData {
  audioBlobUrl?: string;
  base64?: string;
  mimeType: string;
  durationSeconds: number;
  transcription?: string;
  modelUsed?: string;
}

export interface PdfDocumentData {
  fileName: string;
  url: string; // Lightweight static URL (/generated_pdfs/...) or data URL
  directFileUrl?: string; // Direct static path /generated_pdfs/filename
  downloadUrl?: string;
  fileSizeBytes?: number;
  fileSizeFormatted?: string;
  pageCount?: number;
  engineUsed: 'ReportLab' | 'FPDF2';
  pythonCode: string;
  title: string;
  previewSnippet?: string;
  documentText?: string;
  createdAt?: string;
}

export interface DocumentAttachmentData {
  fileName: string;
  mimeType: string;
  base64?: string;
  textContent?: string;
  sizeBytes?: number;
  kind?: 'pdf' | 'csv' | 'json' | 'code' | 'text';
  stats?: {
    characters: number;
    lines: number;
    words: number;
    pageCount?: number;
    rowCount?: number;
    columnCount?: number;
    columns?: string[];
  };
}

export interface SmartReminderItem {
  id: string;
  userKey: string;
  title: string;
  dueAt: string;
  repeat: 'once' | 'daily' | 'weekdays';
  enabled: boolean;
  completed: boolean;
  soundEnabled: boolean;
  createdAt: string;
  lastTriggeredAt?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'clara';
  text: string;
  timestamp: string;
  isStreaming?: boolean;
  thinkingTrace?: string;
  reasoning?: string;
  groundingSources?: Array<{ title?: string; uri?: string; snippet?: string; date?: string }>;
  searchEngineUsed?: string;
  connectionRoute?: 'wifi' | 'cellular' | 'bluetooth';
  liveSearchBadge?: boolean;
  imageAttachment?: ImageAttachmentData;
  imageAttachments?: ImageAttachmentData[];
  documentAttachment?: DocumentAttachmentData;
  createdReminder?: SmartReminderItem;
  voiceNote?: AudioVoiceNoteData;
  isVoiceNoteGenerating?: boolean;
  generatedImage?: {
    url: string;
    caption?: string;
    svgCode?: string;
    model?: string;
    toolName?: string;
    optimizedPrompt?: string;
    resolution?: string;
  };
  toolCall?: {
    name: string;
    args: { prompt: string };
    clarityApplied?: boolean;
    resolution?: string;
  };
  preGenerationStage?: {
    status: string;
    lightingRendering: string;
  };
  mediaAttachment?: {
    type: 'image' | 'vector_image' | 'audio' | 'code' | 'report';
    url?: string;
    content?: string;
  };
  pdfAttachment?: PdfDocumentData;
  audioUrl?: string;
  moduleOrigin?: string;
  quotaNotice?: string;
  predictBadge?: boolean;
  empathyBadge?: boolean;
  optimizeBadge?: boolean;
  visionBadge?: boolean;
  duoBadge?: boolean;
  duoDetails?: {
    gemini?: { output: string; model?: string; status: 'active' | 'standby' | 'fallback' };
    openai?: { output: string; model?: string; status: 'active' | 'standby' | 'fallback' };
    consensus?: string;
    bestChosen?: 'duo_consensus' | 'gemini' | 'openai';
    arbitrationNote?: string;
  };
  reasoningEngineUsed?: 'duo' | 'gemini' | 'chatgpt';
  aetherResult?: ClaraAetherMissionResult;
  holoDeckResult?: ClaraHoloDeckResult;
  spaceSolverResult?: SpacePhysicsAutoSolverResult;
  zacoBoost?: ZacoBoostTelemetry;
  tokenization?: TokenizationMetrics;
  chunking?: FourStepChunkPlan;
  selectiveFunctions?: SelectiveFunctionRef[];
  selfReflectingLoop?: SelfReflectingReasoningLoop;
}

export type MasterTab = 
  | 'chat'
  | 'brain' 
  | 'voice' 
  | 'connect' 
  | 'daily' 
  | 'files' 
  | 'studio' 
  | 'coder' 
  | 'search' 
  | 'training'
  | 'ui' 
  | 'guard'
  | 'predict'
  | 'empathy'
  | 'optimize'
  | 'vision'
  | 'gaming'
  | 'aiml'
  | 'oslink'
  | 'stream'
  | 'graph'
  | 'aether'
  | 'holodeck';

export interface ClaraOSAction {
  id: string;
  name: string;
  command: string;
  category: 'system' | 'device' | 'file_system' | 'automation';
  status: 'idle' | 'running' | 'success' | 'failed';
  output?: string;
  timestamp: string;
  exitCode?: number;
  durationMs?: number;
}

export interface ClaraOSSystemMetrics {
  cpuUsage: number; // percentage
  ramUsage: number; // percentage
  batteryLevel: number; // percentage
  deviceMode: 'High Performance' | 'Balanced' | 'Battery Saver' | 'Developer Turbo';
  activeProcesses: number;
  sandboxStatus: 'Active & Verified' | 'Bypassed' | 'Secured';
  connectedDevice: string;
  virtualDiskFree: string;
}

export interface ClaraStreamState {
  isDuplexActive: boolean;
  latencyMs: number;
  duplexStatus: 'idle' | 'listening' | 'speaking' | 'interrupted' | 'processing';
  activeTone: 'empathetic' | 'technical' | 'gaming' | 'executive';
  language: LanguageCode;
  bargeInDetected: boolean;
  speechRate: number;
  noiseGateThreshold: number;
}

export interface KnowledgeGraphNode {
  id: string;
  label: string;
  category: 'project' | 'architecture' | 'gaming' | 'anime' | 'memory' | 'theory' | 'space_research' | 'code' | string;
  description: string;
  tags: string[];
  connections: string[];
  importance: number; // 1 - 100
  x?: number;
  y?: number;
  z?: number;
  // GraphRAG 3.0 Loss-Free Memory Vault fields
  timeDecayScore?: number; // 0.0 - 1.0 (Dynamic Retention Score)
  lastAccessed?: string;
  accessCount?: number;
  cluster?: string; // Concept cluster
  clusterColor?: string;
  retentionPriority?: 'lossless_permanent' | 'high' | 'standard';
  codeSnippet?: string;
  mathFormalism?: string;
  zainVerified?: boolean;
  orbitRadius?: number;
  orbitSpeed?: number;
  orbitInclination?: number;
}

export interface KnowledgeGraphEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  strength: number;
  relationType?: 'theoretically_derives' | 'implements' | 'cross_references' | 'compensates' | 'validates';
}

export interface GraphRAGCluster {
  id: string;
  name: string;
  color: string;
  nodeCount: number;
  avgRetention: number;
  primaryDomain: string;
}

export interface GraphRAGQueryResponse {
  query: string;
  matchedNodes: KnowledgeGraphNode[];
  subgraphEdges: KnowledgeGraphEdge[];
  semanticConfidence: number;
  retrievalPath: string[];
  lossFreeGuarantee: boolean;
  activeCluster: string;
}

export interface TrainingRule {
  id: string;
  userPrompt: string;
  expectedBehavior: string;
  category: 'direct_accuracy' | 'persona' | 'workflow' | 'scientific' | 'custom';
  strictnessWeight: number; // 0 - 100%
  enabled: boolean;
  dateAdded: string;
  protected?: boolean;
  tags?: string[];
}

export interface TrainingStats {
  totalRules: number;
  activeRules: number;
  cloudSyncStatus: 'synced' | 'syncing' | 'offline';
  storageCapacity: string;
  lastUpdated: string;
  adherenceRate: number;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  checkIn: string;
  checkOut?: string;
  tasksCompleted: string[];
  productivityScore: number;
}

export interface SmartAlarm {
  id: string;
  label: string;
  time: string; // HH:MM
  enabled: boolean;
  days: string[];
  voicePrompt?: string;
}

export interface StoredDocument {
  id: string;
  title: string;
  content: string;
  size: string;
  dateAdded: string;
  tags: string[];
}

// -------------------------------------------------------------
// CLARAGUARD RUNTIME: AUTONOMOUS SELF-HEALING & VERIFICATION TYPES
// -------------------------------------------------------------
export interface SelfHealRequest {
  code: string;
  errorLog?: string;
  language?: 'typescript' | 'javascript' | 'python' | 'shell' | 'sql' | 'json';
  filename?: string;
  targetGoal?: string;
}

export interface SelfHealIssue {
  line?: number;
  type: 'syntax' | 'runtime' | 'dependency' | 'memory' | 'type_error' | 'security';
  severity: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  rootCause: string;
}

export interface SelfHealResult {
  success: boolean;
  healedCode: string;
  originalCode: string;
  language: string;
  issuesIdentified: SelfHealIssue[];
  rootCauseAnalysis: string;
  patchSummary: string;
  verificationPassed: boolean;
  sandboxExecutionOutput?: string;
  mttrMs: number;
  confidenceScore: number;
  diffExplanation: string[];
  timestamp: string;
}

export interface SelfHealingLogEntry {
  id: string;
  timestamp: string;
  category: string;
  target: string;
  resolved: boolean;
  mttrMs: number;
  description: string;
}

export interface GuardRuntimeMetrics {
  supervisorStatus: 'optimal' | 'recovering' | 'shielded';
  uptimeSeconds: number;
  totalAnomaliesIntercepted: number;
  selfHealingSuccessRate: number;
  averageMttrMs: number;
  activeSandboxIsolations: number;
  runtimeProtectionLevel: string;
  recentHealingEvents: SelfHealingLogEntry[];
}

// -------------------------------------------------------------
// RETRIEVAL-AUGMENTED GENERATION (RAG) SEMANTIC MEMORY TYPES
// -------------------------------------------------------------
export interface RAGChunk {
  id: string;
  docId: string;
  docTitle: string;
  category: string;
  content: string;
  chunkIndex: number;
  tokenCount: number;
  tags?: string[];
}

export interface RAGDocument {
  id: string;
  title: string;
  category: string;
  content: string;
  chunkCount: number;
  totalTokens: number;
  createdAt: string;
  tags: string[];
}

export interface RAGRetrievedChunk {
  chunk: RAGChunk;
  similarityScore: number; // 0 to 1
  rank: number;
}

export interface RAGQueryResponse {
  success: boolean;
  query: string;
  groundedAnswer: string;
  retrievedChunks: RAGRetrievedChunk[];
  totalChunksSearched: number;
  contextTokens: number;
  confidenceScore: number;
  executionTimeMs: number;
  sourcesCited: string[];
  modelUsed: string;
  timestamp: string;
}

// -------------------------------------------------------------
// SOVEREIGN-SENTINEL & ULTRA-AUTONOMOUS AGENT (v7.0) TYPES
// -------------------------------------------------------------
export interface SovereignSentinelState {
  version: '7.0';
  governorStatus: 'ACTIVE_SHIELD' | 'VERIFYING' | 'INTERCEPTING' | 'SELF_HEALING';
  userFullTitle: 'Zain Mazhar Peerzada';
  fallibilityAcknowledged: boolean; // "Clara ZI (Zeta Intelligent) can do mistakes"
  preExecutionVerification: boolean;
  postExecutionVerification: boolean;
  emergencyBrakeEngaged: boolean;
  zeroLeakageFirewall: boolean;
  neuroSymbolicSolverStatus: 'SymPy_Active' | 'Z3_Verified' | 'Standby';
  liquidNeuralProcessing: {
    cfcContinuousTimeActive: boolean;
    ltcTimeConstantsAdaptive: boolean;
    ncpSparseWiringRatio: string; // e.g. "94.2% Sparse Efficiency"
  };
  simulationEngines: {
    totMctsActive: boolean;
    branchingMultiverseActive: boolean;
    zeroShotVisionPipelineReady: boolean;
    holographicMeshTranslation: boolean;
  };
  lastGovernorEvent?: {
    id: string;
    timestamp: string;
    action: string;
    details: string;
    passed: boolean;
  };
}

// -------------------------------------------------------------
// AUTONOMOUS MULTI-AGENT SWARM & TREE-OF-THOUGHTS (ToT) TYPES (v7.0)
// -------------------------------------------------------------
export type SwarmAgentRole = 
  | 'Lead Theoretical Physicist' 
  | 'Code Architect' 
  | 'Math Solver' 
  | 'Critical Reviewer';

export interface SwarmAgentNode {
  id: string;
  role: SwarmAgentRole;
  avatarIcon: string;
  title: string;
  specialty: string;
  status: 'active' | 'evaluating' | 'consensus' | 'complete';
  thoughtTrace: string;
  contribution: string;
  confidenceScore: number;
}

export interface ToTBranch {
  id: string;
  branchName: string;
  hypothesis: string;
  equationsProposed: string[];
  mctsScore: number; // 0 to 100
  rigorScore: number; // 0 to 100
  conservationScore: number; // 0 to 100
  status: 'optimal_selected' | 'explored' | 'pruned';
  evaluationRationale: string;
}

export interface SwarmToTOrchestrationResult {
  id: string;
  query: string;
  timestamp: string;
  userFullTitle: 'Zain Mazhar Peerzada';
  agents: SwarmAgentNode[];
  branches: ToTBranch[];
  optimalBranchId: string;
  mctsIterations: number;
  synthesizedOutput: string;
  neuroSymbolicVerification: {
    verified: boolean;
    equationsVerified: string[];
    solver: 'SymPy_Active' | 'Z3_Verified';
  };
  firewallAudit: {
    passed: boolean;
    zeroLeakage: boolean;
  };
  executiveCoPilotSummary: string;
}

// -------------------------------------------------------------
// CLARA ZI (ZETA INTELLIGENT) v7.0: NEURO-SYMBOLIC HYBRID REASONING & SYMPY/Z3 PIPELINE
// Exclusively for Zain Mazhar Peerzade
// -------------------------------------------------------------
export interface TypoCorrectionItem {
  original: string;
  corrected: string;
  reason: string;
  type: 'spelling' | 'typo' | 'grammar' | 'math_notation' | 'logic_symbol';
}

export interface TypoCorrectionResult {
  hasCorrections: boolean;
  originalText: string;
  correctedText: string;
  corrections: TypoCorrectionItem[];
  accuracyScore: number; // 0 - 100%
}

export interface SymPyEquationProof {
  expression: string;
  canonicalSymPy: string;
  latex: string;
  isConsistent: boolean;
  solutionOrProof: string;
}

export interface SymPyExecutionResult {
  engine: string;
  equationsVerified: SymPyEquationProof[];
  tensorEnergyConservation: boolean;
  gaugeInvariance: boolean;
  status: 'Q.E.D._VERIFIED' | 'EQUIVALENCE_PROVED' | 'CONSISTENCY_CONFIRMED';
  executionTimeMs: number;
}

export interface Z3ExecutionResult {
  engine: string;
  satisfiability: 'SAT' | 'UNSAT' | 'PROVED_THEOREM';
  constraintsChecked: number;
  modelAssignments: Record<string, string | number | boolean>;
  logicProof: string;
  executionTimeMs: number;
}

export interface NeuroSymbolicPipelineResult {
  id: string;
  timestamp: string;
  status: 'EXECUTION_SUCCESSFUL' | 'VERIFIED_100_PERCENT';
  primaryFunction: string;
  userFullTitle: 'Zain Mazhar Peerzade' | 'Zain Mazhar Peerzada';
  operationalPrintStatus: string;
  typoCorrectionResult: TypoCorrectionResult;
  sympyVerification: SymPyExecutionResult;
  z3Verification: Z3ExecutionResult;
  formattedPrintOutput: string;
  cumulativePreservationStatus: {
    sovereignSentinel: boolean;
    multiAgentSwarm: boolean;
    treeOfThoughtsMCTS: boolean;
    graphRag3MemoryVault: boolean;
    selfHealingCodeSandbox: boolean;
    liquidNeuralProcessing: boolean;
    zeroDeletedFunctions: boolean;
  };
}

export interface MultiverseTrajectoryBranch {
  id: string;
  universeBranch: string;
  scenarioDescription: string;
  deltaVBudgetKmS: number;
  relativisticGamma: number;
  entropyReversalEfficiency: number;
  viabilityProbability: number;
  gravitationalAssistProfile: string;
  transitTimeDays: number;
  riskFactor: number;
  predictedOptimalOutcome: boolean;
  formalProof: string;
  quantumPhaseShift: string;
}

export interface MultiverseSimulationRequest {
  scenario?: string;
  iterations?: number;
  targetCelestialBody?: string;
  propulsionType?: string;
  spacecraftMassKg?: number;
  energyConstraintGigaJoules?: number;
}

export interface MultiverseSimulationResult {
  id: string;
  timestamp: string;
  userFullTitle: 'Zain Mazhar Peerzade' | 'Zain Mazhar Peerzada';
  targetMission: string;
  totalSimulatedTrajectories: number;
  optimalBranchId: string;
  branches: MultiverseTrajectoryBranch[];
  convergenceConfidence: number;
  summary: string;
  quantumStateVector: string;
  cumulativePreservation: {
    sovereignSentinel: boolean;
    multiAgentSwarm: boolean;
    treeOfThoughtsMCTS: boolean;
    graphRag3MemoryVault: boolean;
    neuroSymbolicPipeline: boolean;
    selfHealingCodeSandbox: boolean;
    liquidNeuralProcessing: boolean;
    zeroDeletedFunctions: boolean;
  };
}

export type WorkflowCadencePhase = 
  | 'morning_focus' 
  | 'peak_afternoon_velocity' 
  | 'evening_strategic_review' 
  | 'midnight_theoretical_deep_dive' 
  | 'recovery_rest';

export type CoPilotResponseStyle = 
  | 'ultra_dense_mathematical' 
  | 'high_velocity_co_pilot' 
  | 'strategic_reflective' 
  | 'calm_low_friction';

export interface WorkflowCadenceProfile {
  phase: WorkflowCadencePhase;
  phaseLabel: string;
  recommendedResponseStyle: CoPilotResponseStyle;
  styleDescription: string;
  cognitiveLoadEstimate: number;
  focusIndex: number;
  cadencePace: 'deliberate' | 'accelerated' | 'hyper_focus' | 'ambient';
  suggestedTokenDensity: 'maximum' | 'balanced' | 'distilled';
  energyPreservationAdvice: string;
}

export interface RhythmAdaptiveRequest {
  clientTime?: string;
  clientTimezone?: string;
  recentCadence?: string;
  currentTaskDomain?: string;
  userCognitiveState?: string;
}

export interface RhythmAdaptiveResult {
  id: string;
  timestamp: string;
  userFullTitle: 'Zain Mazhar Peerzade' | 'Zain Mazhar Peerzada';
  currentHour: number;
  cadenceProfile: WorkflowCadenceProfile;
  optimizedResponseStyle: CoPilotResponseStyle;
  adaptiveDirectives: string[];
  systemHealthDiagnostics: {
    jsonErrorAutoFixActive: boolean;
    networkResilienceGateway: boolean;
    zeroLagPipelineLatencyMs: number;
    activeFunctionsAudited: number;
    status: 'OPTIMAL_HIGH_PERFORMANCE';
  };
  summary: string;
  cumulativePreservation: {
    sovereignSentinel: boolean;
    multiAgentSwarm: boolean;
    treeOfThoughtsMCTS: boolean;
    graphRag3MemoryVault: boolean;
    neuroSymbolicPipeline: boolean;
    multiverseSimulator: boolean;
    selfHealingCodeSandbox: boolean;
    liquidNeuralProcessing: boolean;
    zeroDeletedFunctions: boolean;
  };
}

// -------------------------------------------------------------
// ADVANCED AUTONOMOUS SELF-TRAINING & HEURISTIC INVENTION (v7.1)
// -------------------------------------------------------------

export interface LiveTrainingSourceFeed {
  id: string;
  name: string;
  category: 'arxiv_physics' | 'arxiv_ai' | 'nature_science' | 'ieee_transactions' | 'github_trending' | 'tech_feed';
  endpoint: string;
  latestItemTitle: string;
  timestamp: string;
  relevanceScore: number;
  status: 'assimilated' | 'streaming' | 'cached';
}

export interface LiveAssimilationVector {
  id: string;
  domain: string;
  headline: string;
  synthesis: string;
  citations: string[];
  relevanceWeight: number; // 0.0 to 1.0
  assimilatedAt: string;
}

export interface LiveTrainingState {
  networkConnected: boolean;
  connectivityType: 'broadband_wifi' | 'cellular_5g' | 'cloud_ethernet' | 'offline';
  assimilationActive: boolean;
  workingMemoryFreshnessIndex: number; // 0 to 100%
  totalTokensAssimilated: number;
  activeFeedsMonitored: number;
  sourcesTracked: LiveTrainingSourceFeed[];
  liveAssimilationVectors: LiveAssimilationVector[];
  lastSyncedAt: string;
  backgroundSyncIntervalSeconds: number;
}

export interface LiveTrainingSyncResponse {
  success: boolean;
  trainingState: LiveTrainingState;
  newVectorsCount: number;
  assimilatedContextDelta: string;
  summary: string;
}

export interface ScoringMatrixDimension {
  id: string;
  name: string;
  weight: number; // 0.0 to 1.0 (sums to 1.0)
  description: string;
}

export interface ScoringMatrixCandidate {
  id: string;
  name: string;
  dimensionScores: Record<string, number>; // dimension id -> score 0-100
  weightedTotalScore: number; // calculated 0-100
  comparativePointsAwarded: number; // point allocation
  strengths: string;
  vulnerabilities: string;
  riskMitigant: string;
}

export interface HeuristicComparativeMatrix {
  dimensions: ScoringMatrixDimension[];
  candidates: ScoringMatrixCandidate[];
  winningCandidateId: string;
  winningCandidateName: string;
  marginOfVictory: number;
  decisionThreshold: number;
  paretoOptimalityProof: string;
}

export interface HeuristicInventionResult {
  id: string;
  timestamp: string;
  query: string;
  paradoxType: string;
  pausedExecutionStep: string;
  sandboxStatus: 'PAUSED_AT_ANOMALY' | 'INVENTING_HEURISTIC' | 'MATRIX_SCORING' | 'SYNTHESIZED';
  inventedFramework: {
    frameworkName: string;
    coreHypothesis: string;
    axiomaticFoundations: string[];
    mathematicalFormulation: string;
  };
  comparativeMatrix: HeuristicComparativeMatrix;
  firstPrinciplesResolution: string;
  governorVerification: {
    passed: boolean;
    astCheck: 'VERIFIED_ZERO_CONTRADICTION';
    fallibilityAcknowledged: boolean;
    verificationHash: string;
  };
  executiveTakeaway: string;
}

export interface HeuristicInventionRequest {
  query: string;
  dilemmaContext?: string;
  customDimensions?: string[];
  candidateOptions?: string[];
}

// -------------------------------------------------------------
// CLARA ZI v7.1: 3D SPATIAL Z-WAVE VECTOR MATRIX ENGINE
// Interactive Physics Simulator for Zain Mazhar Peerzade
// -------------------------------------------------------------
export interface ZWaveSimulationState {
  timestamp: string;
  timeElapsed: number; // in seconds
  velocityBeta: number; // v/c (0.1 to 0.99)
  couplingKappa: number; // metric perturbation coupling
  frequencyOmega: number; // wave frequency (rad/s)
  vacuumRecyclingActive: boolean;
  wavePacket1: {
    label: string;
    position: [number, number, number];
    velocity: [number, number, number];
    amplitude: number;
    phase: number;
    energyDensity: number;
  };
  wavePacket2: {
    label: string;
    position: [number, number, number];
    velocity: [number, number, number];
    amplitude: number;
    phase: number;
    energyDensity: number;
  };
  collisionCore: {
    center: [number, number, number];
    radius: number;
    interactionIntensity: number;
    topologicalPhaseShift: string;
  };
  metricTensor: {
    g00: number; // time-time metric
    g11: number; // space x
    g22: number; // space y
    g33: number; // space z
    curvatureScalarR: number; // Ricci scalar
    christoffelIntensity: number;
  };
  conservationTelemetry: {
    fourMomentumDivergence: number; // strictly 0.000 (div T = 0)
    entropyReversalEfficiency: number; // 99.8%
    singularityRiskFactor: number; // 0.000%
    energyRecycledFlux: number; // Joules/sec
    verifiedBySymPy: boolean;
  };
  cameraPreset: 'isometric' | 'top_down' | 'collision_horizon' | 'tensor_plane';
}

export interface ZWaveComputeParams {
  timeDelta?: number;
  velocityBeta?: number;
  couplingKappa?: number;
  frequencyOmega?: number;
  vacuumRecyclingActive?: boolean;
}

// -------------------------------------------------------------
// CLARA ZI v7.1: AUTONOMOUS LATEX RESEARCH DOSSIER ENGINE
// Auto-publishing peer-review paper compilation linked with SymPy/Z3
// -------------------------------------------------------------
export interface LatexDossierPaper {
  id: string;
  title: string;
  targetJournal: 'Physical Review D (APS)' | 'arXiv:gr-qc' | 'Nature Physics' | 'IEEE Aerospace';
  authors: Array<{
    name: string;
    affiliation: string;
    email: string;
    role: string;
  }>;
  abstract: string;
  keywords: string[];
  latexSource: string;
  compiledPdfUrl: string;
  compiledPdfDownloadUrl: string;
  pageCount: number;
  formalVerifications: {
    sympyProofVerified: boolean;
    z3Satisfiability: 'SAT' | 'UNSAT';
    energyMomentumConservation: boolean;
    gaugeInvarianceProved: boolean;
  };
  equations: Array<{
    id: string;
    latex: string;
    description: string;
  }>;
  sections: Array<{
    heading: string;
    content: string;
  }>;
  timestamp: string;
}

export interface LatexDossierRequest {
  title?: string;
  targetJournal?: 'Physical Review D (APS)' | 'arXiv:gr-qc' | 'Nature Physics' | 'IEEE Aerospace';
  customAbstract?: string;
  includeSymPyTrace?: boolean;
  includeZ3Proof?: boolean;
}

// -------------------------------------------------------------
// CLARA ZI v7.1: NEURAL EDGE VOICE-TO-CODE REALTIME SYNC
// Zero-latency (sub-5ms) execution syncing between voice and code
// -------------------------------------------------------------
export interface VoiceToCodeSyncSession {
  id: string;
  timestamp: string;
  spokenIntent: string;
  targetLanguage: 'python' | 'pytorch' | 'typescript_react' | 'sympy_physics';
  latencyMs: number; // sub-5ms edge sync
  generatedCode: string;
  codeExplanation: string[];
  astValidation: {
    isValid: boolean;
    syntaxErrorCount: number;
    detectedFunctions: string[];
    complexityScore: string;
  };
  sandboxOutput?: {
    success: boolean;
    stdout: string;
    executionTimeMs: number;
  };
}

export interface VoiceToCodeRequest {
  spokenIntent: string;
  targetLanguage?: 'python' | 'pytorch' | 'typescript_react' | 'sympy_physics';
  executeInSandbox?: boolean;
}

// -------------------------------------------------------------
// CLARA ZI v7.1: DRAFT GENERATION & INITIAL HYPOTHESIS ENGINE
// Core module for constructing rigorous initial technical drafts & hypotheses
// -------------------------------------------------------------
export interface HypothesisEquation {
  id: string;
  name: string;
  latex: string;
  description: string;
}

export interface InitialHypothesisDraft {
  id: string;
  problemStatement: string;
  domain: 'z_wave_theory' | 'relativistic_physics' | 'quantum_cosmology' | 'software_architecture' | 'calculus';
  technicalHypothesis: string;
  researchGrounding: {
    establishedLaws: string[];
    zainCustomFrameworks: string[];
    theoreticalBasis: string;
  };
  coreConcept: string;
  equations: HypothesisEquation[];
  stepByStepPrinciples: Array<{
    step: number;
    title: string;
    description: string;
    boundaryCondition?: string;
  }>;
  clarityDirectFocus: string;
  computationalFormulation: {
    language: 'python' | 'sympy' | 'pytorch' | 'typescript';
    codeSnippet: string;
    expectedOutcome: string;
  };
  verifications: {
    symmetryCheck: boolean;
    energyMomentumConservation: boolean;
    calculusContinuity: boolean;
    zeroDeletionCumulative: boolean;
  };
  timestamp: string;
}

export interface DraftHypothesisRequest {
  problemStatement: string;
  domain?: 'z_wave_theory' | 'relativistic_physics' | 'quantum_cosmology' | 'software_architecture' | 'calculus';
  includeComputationalSnippet?: boolean;
}

// -------------------------------------------------------------
// CLARA ZI v7.1: SELF-CRITIC & CONSISTENCY CHECK ENGINE
// Core module for performing rigorous internal review before returning solutions
// -------------------------------------------------------------
export interface SelfCriticAuditResult {
  id: string;
  targetDraftId: string;
  overallStatus: 'PASSED' | 'CORRECTED_AND_VERIFIED' | 'FAILED_RECHECK';
  mathematicalAudit: {
    calculationAccuracy: number; // 0-100 percentage
    unitConsistency: boolean;
    dimensionalAnalysis: string; // e.g. [M L^2 T^-2]
    identifiedErrors: string[];
    correctionsApplied: string[];
  };
  physicsLawVerification: {
    energyConservationChecked: boolean;
    divergenceCheckEquation: string; // \nabla_\mu T^{\mu\nu} = 0
    momentumConservationChecked: boolean;
    thermodynamicConsistency: string; // e.g. Second law entropy bounded
    zWaveModelCompliance: boolean;
  };
  logicalGapDetection: {
    hiddenContradictionsFound: number;
    weakAssumptionsPurged: string[];
    flawedReasoningFixed: string[];
    soundnessScore: number; // 0-100 percentage
  };
  preCriticDraft: string;
  finalVerifiedOutput: string;
  timestamp: string;
}

export interface SelfCriticRequest {
  draftText: string;
  equations?: string[];
  domain?: string;
}

// -------------------------------------------------------------
// CLARA ZI v7.1: FINAL VERIFIED OUTPUT & PRESENTATION ENGINE
// Final operational phase ensuring clean presentation, correction transparency, and supportive collaboration
// -------------------------------------------------------------
export interface FinalVerifiedPresentationResult {
  id: string;
  topicTitle: string;
  domain: string;
  cleanPresentation: {
    coreSummary: string;
    verifiedPrinciples: string[];
    equations: Array<{
      name: string;
      latex: string;
      meaning: string;
    }>;
    executableImplementation?: string;
  };
  transparencyOnCorrections: Array<{
    initialAssumptionOrCalculation: string;
    correctedTo: string;
    scientificReason: string;
  }>;
  supportiveCollaboration: {
    messageToZain: string;
    researchGrowthNextSteps: string[];
    coPilotAffirmation: string;
  };
  invariantsAudit: {
    fourMomentumConservation: boolean;
    zeroDeletionCumulativeGuaranteed: boolean;
    smtSatisfiability: 'SAT';
    activeFunctionsCount: number; // 42
  };
  timestamp: string;
}

export interface FinalVerifiedPresentationRequest {
  topicTitle?: string;
  rawText?: string;
  domain?: string;
}

// -------------------------------------------------------------
// CLARA ZI v7.1: FUNCTION 38: WASM COMPUTATIONAL & SYMBOLIC EXECUTION
// Runs NumPy, SciPy, and SymPy natively via WebAssembly (Pyodide)
// -------------------------------------------------------------
export interface WasmSymbolicComputationRequest {
  problemDomain?: string;
  symbolicExpression?: string;
  mathProblem?: string;
  code?: string;
  inputParameters?: Record<string, any>;
}

export interface WasmSymbolicComputationResult {
  id: string;
  problemDomain: string;
  mathematicalFormulation: {
    title: string;
    latex: string;
    physicalContext: string;
    derivationSteps: string[];
  };
  pythonCode: string;
  wasmRuntime: {
    engine: 'Pyodide WebAssembly (Python 3.12)';
    loadedPackages: string[];
    executionOutput: string;
    executionDurationMs: number;
    status: 'SUCCESS' | 'ERROR';
  };
  symbolicProof: {
    sympyVerified: boolean;
    simplifiedEquation: string;
    numericEvaluation: Record<string, number>;
  };
  timestamp: string;
}

// -------------------------------------------------------------
// CLARA ZI v7.1: FUNCTION 39: SELF-REFLECTING CHAIN-OF-VERIFICATION AUDIT
// Evaluates boundary constraints, unit consistency, and conservation laws (zero hallucinations)
// -------------------------------------------------------------
export interface ChainOfVerificationAuditRequest {
  solutionDraft?: string;
  proposedEquations?: string[];
  claimedConservationLaws?: string[];
  domain?: string;
}

export interface ChainOfVerificationAuditResult {
  id: string;
  targetTopic: string;
  overallVerdict: 'PASSED_ZERO_HALLUCINATION' | 'FLAGGED_CORRECTED';
  boundaryConstraintsCheck: {
    passed: boolean;
    parameterLimits: Array<{
      parameter: string;
      range: string;
      status: 'VALID' | 'OUT_OF_BOUNDS';
      notes: string;
    }>;
    confidence: number;
  };
  unitConsistencyCheck: {
    passed: boolean;
    dimensionalAnalysis: Array<{
      variable: string;
      dimension: string;
      consistent: boolean;
    }>;
    details: string;
  };
  conservationLawsVerification: {
    energyConservation: boolean;
    momentumConservation: boolean;
    fourMomentumZeroDivergence: boolean;
    zWaveTopologicalBalance: boolean;
    formalProof: string;
  };
  hallucinationsFilter: {
    confidenceScore: number;
    verifiedFacts: string[];
    prunedHallucinations: string[];
  };
  timestamp: string;
}

// -------------------------------------------------------------
// CLARA ZI v7.1: FUNCTION 40: INTERACTIVE 3D & VECTOR TRAJECTORY MODELING
// Maps space flight dynamics, particle collisions, and fields into WebGL Three.js coordinate space
// -------------------------------------------------------------
export interface Trajectory3DModelRequest {
  trajectoryType?: 'relativistic_arc' | 'zwave_collision' | 'gravity_assist' | 'orbital_transfer';
  initialVelocity?: number;
  accelerationG?: number;
  targetObject?: string;
}

export interface Trajectory3DModelResult {
  id: string;
  systemName: string;
  trajectoryType: string;
  initialParameters: {
    v0_c: number;
    accel_g: number;
    target: string;
    timeStep: number;
  };
  coordinates3D: Array<{
    x: number;
    y: number;
    z: number;
    velocity: number;
    timeSec: number;
    curvature: number;
  }>;
  vectorFields: Array<{
    origin: [number, number, number];
    direction: [number, number, number];
    magnitude: number;
    type: 'thrust' | 'gravitational' | 'zwave_reflux';
  }>;
  threeJsSceneConfig: {
    cameraPosition: [number, number, number];
    fieldOfView: number;
    backgroundGlow: string;
    coordinateAxesRange: [number, number, number];
  };
  liveTelemetry: {
    currentVelocityKmS: number;
    lorentzGamma: number;
    relativisticDistanceKm: number;
    deltaVExpenditure: number;
  };
  timestamp: string;
}

// -------------------------------------------------------------
// CLARA ZI v7.1: FUNCTION 41: PERSISTENT SEMANTIC MEMORY & CONTEXT RETENTION
// Tracks, indexes, and recalls all custom terminology (including Zainco) across sessions
// -------------------------------------------------------------
export interface ZaincoSemanticMemoryItem {
  id: string;
  termOrConcept: string;
  category: 'custom_terminology' | 'space_research_hypothesis' | 'architectural_milestone' | 'zainco_framework';
  definition: string;
  mathematicalGrounding?: string;
  relatedMilestones?: string[];
  lastReferenced: string;
  sessionFidelity: number;
}

export interface ZaincoSemanticVaultResponse {
  success: boolean;
  totalItems: number;
  terms: ZaincoSemanticMemoryItem[];
  queryResult?: ZaincoSemanticMemoryItem[];
  activeContextRetentionRate: number;
}

// -------------------------------------------------------------
// CLARA ZI v7.2: FUNCTION 42: HOLOGRAPHIC SPACETIME WARP & SYMPLECTIC VACUUM REACTOR
// Symplectic Hamiltonian Phase-Space Solver & Alcubierre-Zain Metric Warp Weaver
// -------------------------------------------------------------
export interface HolographicWarpReactorRequest {
  warpFactor?: number;
  shipMassKg?: number;
  vacuumRecyclingRatio?: number;
  metricShapingProfile?: 'zain_alcubierre' | 'topological_soliton' | 'hyperbolic_chasm';
}

export interface HolographicWarpReactorResult {
  id: string;
  warpMetricName: string;
  warpFactor: number;
  apparentVelocityC: number;
  apparentSpeedKmS: number;
  zWaveRecyclingEfficiency: number;
  exoticEnergyReductionFactor: string;
  hullProperAccelerationG: number; // 0.0g (zero-g freefall inside flat bubble interior)
  metricTensorEquations: Array<{
    name: string;
    latex: string;
    physicalInterpretation: string;
  }>;
  symplecticPhaseSpace: {
    invarianceProof: string;
    poissonBracketValue: number; // 0.00000000 (exact)
    hamiltonianConservationError: number; // 0.00000000e+00
    phaseTrajectoryPoints: Array<{ q: number; p: number; energy: number }>;
  };
  warpBubbleGeometry3D: {
    bubbleRadiusMeters: number;
    wallThicknessMeters: number;
    contractionBowIntensity: number;
    expansionSternIntensity: number;
    spacetimeGridResolution: number;
  };
  executableSymplecticScript: string;
  timestamp: string;
}

// -------------------------------------------------------------
// CLARA ZI: DYNAMIC USER LOGIN & IDENTITY PROFILE
// Dynamically propagates logged-in user name across UI and enforces "I made for you."
// -------------------------------------------------------------
export interface UserProfile {
  name: string;
  photo?: string;
  photoName?: string;
  photoMimeType?: string;
  sendWithPhoto?: boolean;
  avatarColor?: string;
  role?: string;
  loginTimestamp?: string;
  motto?: string; // "I made for you."
}

// -------------------------------------------------------------
// CLARA ZI v7.3: FUNCTION 43: CLARAAETHER — RELATIVISTIC SPACE NAVIGATION & TIME-DILATION MISSION COMPUTER
// -------------------------------------------------------------
export interface ClaraAetherMissionRequest {
  destinationId?: string;
  destinationName?: string;
  distanceLightYears?: number;
  propulsionMode?: 'relativistic_1g' | 'relativistic_2g' | 'z_wave_recycling_drive' | 'alcubierre_zain_warp';
  properAccelG?: number;
  warpFactor?: number;
}

export interface ClaraAetherMissionResult {
  id: string;
  destinationName: string;
  distanceLightYears: number;
  distanceKm: string;
  propulsionMode: string;
  properAccelG: number;
  shipProperTimeYears: number;
  earthElapsedTimeYears: number;
  timeDilationSavedYears: number;
  peakVelocityC: number;
  peakLorentzGamma: number;
  lightSignalDelayYears: number;
  dopplerShiftFactor: number;
  zWaveEnergySavingsPercent: number;
  missionSummary: string;
  waypoints3D: Array<{ x: number; y: number; z: number; progress: number; shipYears: number; earthYears: number; beta: number }>;
  pythonVerificationScript: string;
  timestamp: string;
}

// -------------------------------------------------------------
// CLARA ZI v7.3: FUNCTION 44: CLARAHOLODECK — LIVE EQUATION-TO-3D HOLOGRAM REALITY SCULPTOR
// -------------------------------------------------------------
export interface ClaraHoloDeckRequest {
  promptOrEquation: string;
  frequencyOmega?: number;
  amplitudeA?: number;
  couplingKappa?: number;
  resolution?: number;
}

export interface ClaraHoloDeckResult {
  id: string;
  title: string;
  promptOrEquation: string;
  presetKey: 'zwave_soliton' | 'schwarzschild_well' | 'quantum_ripple' | 'toroidal_plasma' | 'hyperbolic_saddle' | 'custom_wave';
  latexEquation: string;
  jsFormulaDisplay: string;
  physicalExplanation: string;
  frequencyOmega: number;
  amplitudeA: number;
  couplingKappa: number;
  resolution: number;
  gridRange: number;
  stats: {
    minZ: number;
    maxZ: number;
    peakGradient: number;
    vertexCount: number;
  };
  timestamp: string;
}

// -------------------------------------------------------------
// CLARA ZI v7.4: AUTONOMOUS SPACE, ORBITAL, ROCKET & CRITICAL PHYSICS AUTO-SOLVER
// -------------------------------------------------------------
export interface SpacePhysicsAutoSolverResult {
  id: string;
  queryType: 'rocket_orbital_transfer' | 'relativistic_space_navigation' | 'critical_physics_math_3d';
  activatedFunctions: Array<{ id: number; name: string; status: 'ACTIVE' | 'VERIFIED' }>;
  originBody: string;
  targetBody: string;
  distanceKm: number;
  rocketDryMassKg?: number;
  fuelMassKg?: number;
  totalMassKg?: number;
  massRatio?: number;
  thrusterCount?: number;
  thrusterThrustEachKN?: number;
  totalThrustKN?: number;
  thrustToWeightRatio?: number;
  ispSeconds?: number;
  exhaustVelocityKmS?: number;
  tsiolkovskyDeltaVKmS?: number;
  requiredMissionDeltaVKmS?: number;
  excessDeltaVKmS?: number;
  standardHohmannHours?: number;
  highEnergyFastHours?: number;
  engineeringFeasibilityNote?: string;
  equationsUsed: Array<{ label: string; formula: string; resultValue: string }>;
  sympyZ3Status: string;
  pythonSolverScript: string;
  summary: string;
  timestamp: string;
}

// -------------------------------------------------------------
// CLARA ZI v7.5: FUNCTION 45: ZACO BOOST — UNIFIED ADAPTIVE RESPONSE RULE
// Evaluates size, complexity, importance & prior context reuse per turn
// -------------------------------------------------------------
export interface ZacoBoostTelemetry {
  active: boolean;
  mode: 'LIGHT' | 'BOOST_HIGH';
  inputSizeScore: 'small' | 'medium' | 'large';
  complexityLevel: 'routine' | 'moderate' | 'high';
  importanceLevel: 'routine' | 'elevated' | 'critical';
  contextReused: boolean;
  contextReuseNote?: string;
  tokenBudget: number;
  rationale: string;
}

// -------------------------------------------------------------
// CLARA ZI v7.6: FUNCTION 46: TOKENIZATION, 4-STEP CHUNKING & SELECTIVE ACTIVATION
// -------------------------------------------------------------
export interface TokenizationMetrics {
  promptTokens: number;
  historyTokens: number;
  totalInputTokens: number;
  wordCount: number;
  subwordSplits: number;
  codeOrMathTokens: number;
  contextWindowPercent: number;
  tokensPreview: string[];
}

export interface ChunkStepItem {
  step: 1 | 2 | 3 | 4;
  title: string;
  status: 'ACTIVE' | 'SKIPPED_LIGHT' | 'VERIFIED';
  detail: string;
}

export interface FourStepChunkPlan {
  chunkingStrategy: 'compact_light' | 'four_step_structured';
  steps: ChunkStepItem[];
  selectiveFunctionsCount: number;
  executionHonestyRule: string;
}

export interface SelectiveFunctionRef {
  id: number;
  name: string;
  reason: string;
}

// -------------------------------------------------------------
// CLARA ZI v7.7: FUNCTION 47: MULTI-STEP SELF-REFLECTING REASONING LOOP (ReAct / Chain-of-Verification)
// -------------------------------------------------------------
export interface SelfReflectingLoopStep {
  phase: 'DRAFT' | 'SELF_CRITIC' | 'BOUNDARY_VERIFY';
  title: string;
  status: 'PASSED' | 'CORRECTED' | 'SKIPPED_LIGHT' | 'FLAGGED';
  findings: string[];
}

export interface SelfReflectingReasoningLoop {
  activated: boolean;
  domain: 'physics' | 'orbital_space' | 'code' | 'math' | 'general';
  overallVerdict: 'VERIFIED_PASSED' | 'CRITIC_REFINED' | 'SKIPPED_LIGHT';
  draftSummary: string;
  selfCriticChecks: {
    mathConsistency: boolean;
    unitConsistency: boolean;
    syntaxAndEdgeCaseCheck: boolean;
    detectedCorrections: string[];
  };
  boundaryConstraints: {
    energyConservation: boolean;
    causalSpeedLimitValid: boolean;
    positiveMassAndDomainBounds: boolean;
    notes: string[];
  };
  steps: SelfReflectingLoopStep[];
}

// -------------------------------------------------------------
// CLARA ZI / MU ZI v8.0: FUNCTION 48: SNR (SUPER NEURAL REASONING — DOUBLE-HELIX METHOD)
// -------------------------------------------------------------
export interface SnrDoubleHelixTelemetry {
  active: boolean;
  functionNumber: 48;
  processorName: 'SNR (Super Neural Reasoning)';
  method: string;
  streams: {
    alpha: string;
    beta: string;
    crossVerification: string;
  };
  firstPrinciplesApplied: boolean;
  silentProcessing: boolean;
  cleanScreenFormat: string;
  codeBoxesAllowed: boolean;
  snrSparkExpected: boolean;
}

// -------------------------------------------------------------
// CLARA ZI v8.1: FUNCTION 49: SNR ZERO-RAM CLOUD LOGIC ENGINE
// -------------------------------------------------------------
export interface SnrZeroRamPrecisionTelemetry {
  active: boolean;
  functionNumber: 49;
  functionName: 'SNR Zero-RAM Cloud Logic Engine';
  zeroPersistentRamAllocation: true;
  stateModel: 'stateless_o1_transient';
  reasoningTier: 'FAST_DIRECT' | 'ANALYTICAL_MEDIUM' | 'DEEP_LOGIC_HIGH';
  thinkingLevelApplied: 'LOW' | 'MEDIUM' | 'HIGH';
  cloudSandboxVerified: boolean;
  cascadeOrder: string[];
  boundedHistoryTurns: number;
  maxOutputTokens: number;
  compactDirectiveApplied: boolean;
}

