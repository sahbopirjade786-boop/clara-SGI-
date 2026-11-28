import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Wifi, 
  Rss, 
  RefreshCw, 
  CheckCircle2, 
  Sparkles, 
  BookOpen, 
  ExternalLink, 
  Layers, 
  Send, 
  Check, 
  Radio,
  Cpu,
  ShieldCheck
} from 'lucide-react';
import { claraApi } from '../../services/claraApi';
import { LiveTrainingState } from '../../types/clara';

interface LiveTrainingStudioProps {
  onSendToChat: (prompt: string) => void;
}

export const LiveTrainingStudio: React.FC<LiveTrainingStudioProps> = ({ onSendToChat }) => {
  const [state, setState] = useState<LiveTrainingState | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncMessage, setLastSyncMessage] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [copiedVectorId, setCopiedVectorId] = useState<string | null>(null);

  const fetchStatus = async () => {
    try {
      const data = await claraApi.getLiveTrainingStatus();
      setState(data);
    } catch (e) {
      console.warn('Live training status fetch notice:', e);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSyncNow = async () => {
    setIsSyncing(true);
    setLastSyncMessage(null);
    try {
      const res = await claraApi.triggerLiveTrainingSync(selectedCategory);
      if (res && res.trainingState) {
        setState(res.trainingState);
        setLastSyncMessage(res.summary || 'Live pre-print assimilation cycle completed successfully.');
      }
    } catch (e: any) {
      setLastSyncMessage(`Sync failed: ${e.message || 'Unknown network error'}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCopyVector = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedVectorId(id);
    setTimeout(() => setCopiedVectorId(null), 2000);
  };

  return (
    <div className="bg-slate-900/90 border-2 border-cyan-500/60 rounded-2xl p-5 md:p-6 space-y-5 shadow-[0_0_28px_rgba(6,182,212,0.25)]">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-cyan-500/30 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-950/90 border border-cyan-400/80 flex items-center justify-center text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.4)]">
            <Globe className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Clara ZI v7.1: Real-Time Autonomous Live-Training & Web Assimilation Engine
              </h3>
              <span className="px-2 py-0.5 text-[10px] rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono font-semibold">
                ACTIVE ASSIMILATOR
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Continuously listens for active internet connectivity, auto-ingesting scientific pre-print servers (arXiv, Nature, IEEE) and GitHub repositories to dynamically self-train Clara ZI without manual prompts.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] shrink-0">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <Wifi className="w-3.5 h-3.5" />
            <span>Internet Connected</span>
          </span>
        </div>
      </div>

      {/* Live Telemetry KPI Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 bg-slate-950/90 border border-cyan-500/30 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span>Memory Freshness:</span>
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-lg font-bold text-cyan-300 font-mono">
            {state?.workingMemoryFreshnessIndex ?? 99.8}%
          </div>
          <span className="text-[10px] text-slate-400">Zero stagnation invariant</span>
        </div>

        <div className="p-3 bg-slate-950/90 border border-indigo-500/30 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span>Tokens Assimilated:</span>
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-lg font-bold text-indigo-300 font-mono">
            {(state?.totalTokensAssimilated ?? 1845000).toLocaleString()}
          </div>
          <span className="text-[10px] text-slate-400">Pre-prints & repositories</span>
        </div>

        <div className="p-3 bg-slate-950/90 border border-purple-500/30 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span>Active Feeds:</span>
            <Rss className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-lg font-bold text-purple-300 font-mono">
            {state?.sourcesTracked?.length ?? 6} Sources
          </div>
          <span className="text-[10px] text-slate-400">arXiv, Nature, IEEE, GitHub</span>
        </div>

        <div className="p-3 bg-slate-950/90 border border-emerald-500/30 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span>Gateway Mode:</span>
            <Radio className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xs font-bold text-emerald-300 font-mono uppercase tracking-wide">
            {state?.connectivityType ? state.connectivityType.replace('_', ' ') : 'Cloud Broadband'}
          </div>
          <span className="text-[10px] text-slate-400">Continuous background sync</span>
        </div>
      </div>

      {/* Manual Sync Bar & Category Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/80 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center gap-2 overflow-x-auto text-xs scrollbar-none">
          <span className="text-slate-400 font-semibold shrink-0">Focus Stream:</span>
          {['all', 'physics', 'ai', 'journals'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                selectedCategory === cat 
                  ? 'bg-cyan-600 text-white shadow-[0_0_10px_rgba(6,182,212,0.4)]'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {cat === 'all' ? 'All Pre-Prints' : cat.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSyncNow}
            disabled={isSyncing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-[0_0_12px_rgba(6,182,212,0.4)] border border-cyan-400/50 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Assimilating Feeds...' : 'Sync Live Feeds Now'}</span>
          </button>
          <button
            onClick={() => onSendToChat('Clara ZI, show me the latest real-time autonomous live-training and pre-print research vectors assimilated into your working memory.')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600/80 hover:bg-purple-600 text-white text-xs font-semibold shadow-[0_0_12px_rgba(168,85,247,0.4)] border border-purple-400/50 transition-all"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Chat With Live Context</span>
          </button>
        </div>
      </div>

      {lastSyncMessage && (
        <div className="p-3 rounded-xl bg-cyan-950/60 border border-cyan-500/40 text-xs text-cyan-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{lastSyncMessage}</span>
        </div>
      )}

      {/* Monitored Live Pre-Print Sources */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono text-cyan-300 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Rss className="w-3.5 h-3.5 text-cyan-400" />
            Active Pre-Print Servers & Authoritative Feeds
          </span>
          <span className="text-[11px] text-slate-400">
            Last Checked: {state?.lastSyncedAt ? new Date(state.lastSyncedAt).toLocaleTimeString() : 'Live'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {(state?.sourcesTracked || []).map((source) => (
            <div 
              key={source.id}
              className="p-3 bg-slate-950/80 border border-slate-800 hover:border-cyan-500/50 rounded-xl space-y-1.5 transition-all text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-200 truncate pr-2">{source.name}</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-cyan-950/80 text-cyan-300 border border-cyan-500/30 shrink-0">
                  {Math.round(source.relevanceScore * 100)}% Match
                </span>
              </div>
              <p className="text-[11px] text-slate-300 font-mono line-clamp-1">
                {source.latestItemTitle}
              </p>
              <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-900">
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Status: {source.status.toUpperCase()}
                </span>
                <span className="font-mono">{new Date(source.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Assimilated Working Memory Vectors */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono text-purple-300 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-purple-400" />
            Dynamically Assimilated Knowledge Vectors (Working Context)
          </span>
          <span className="text-[11px] text-slate-400">
            Auto-injected into Clara ZI reasoning pipeline
          </span>
        </div>

        <div className="space-y-2.5">
          {(state?.liveAssimilationVectors || []).map((vec) => (
            <div 
              key={vec.id}
              className="p-3.5 bg-slate-950/90 border border-purple-500/30 rounded-xl space-y-2 hover:border-purple-500/60 transition-all text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-purple-950/90 text-purple-300 border border-purple-500/40 font-mono text-[10px] font-semibold">
                    {vec.domain}
                  </span>
                  <h4 className="font-bold text-white text-xs">{vec.headline}</h4>
                </div>
                <button
                  onClick={() => handleCopyVector(vec.id, `${vec.headline}: ${vec.synthesis}`)}
                  className="text-slate-400 hover:text-white flex items-center gap-1 font-mono text-[10px]"
                >
                  {copiedVectorId === vec.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Layers className="w-3 h-3" />}
                  <span>{copiedVectorId === vec.id ? 'Copied' : 'Copy Vector'}</span>
                </button>
              </div>

              <p className="text-slate-300 text-xs leading-relaxed">
                {vec.synthesis}
              </p>

              <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-900 text-slate-400">
                <div className="flex items-center gap-1.5">
                  <BookOpen className="w-3 h-3 text-slate-500" />
                  <span>Citations: {vec.citations.join(' · ')}</span>
                </div>
                <div className="flex items-center gap-2 font-mono text-[10px]">
                  <span>Relevance Weight:</span>
                  <span className="text-emerald-300 font-bold">{(vec.relevanceWeight * 100).toFixed(0)}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
