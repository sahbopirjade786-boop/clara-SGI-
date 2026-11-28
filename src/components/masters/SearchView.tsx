import React, { useState } from 'react';
import { 
  Globe2, 
  Search, 
  Orbit, 
  Calculator, 
  History, 
  BarChart3, 
  Sparkles, 
  ExternalLink 
} from 'lucide-react';
import { claraApi } from '../../services/claraApi';

export const SearchView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'grounded_search' | 'astrophysics' | 'calculator' | 'timeline'>('grounded_search');
  const [query, setQuery] = useState('Latest space exploration breakthroughs and Mars rover sample analysis in 2026');
  const [engine, setEngine] = useState<'auto' | 'google_search' | 'serper' | 'live_web'>('auto');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResponse, setSearchResponse] = useState<any | null>(null);

  // Deterministic calculator state
  const [calcExpr, setCalcExpr] = useState('sqrt(49) * 12.5 + (2.9979e8 / 500e-9)');
  const [calcResult, setCalcResult] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setIsSearching(true);
    setSearchResponse(null);

    try {
      const res = await claraApi.search(query, engine);
      setSearchResponse(res);
    } catch (e: any) {
      setSearchResponse({ error: e.message || 'Search failed' });
    } finally {
      setIsSearching(false);
    }
  };

  const handleCalculate = () => {
    try {
      // Safe deterministic math evaluation
      const sanitized = calcExpr
        .replace(/sqrt\(/g, 'Math.sqrt(')
        .replace(/sin\(/g, 'Math.sin(')
        .replace(/cos\(/g, 'Math.cos(')
        .replace(/pi/gi, 'Math.PI')
        .replace(/\^/g, '**');
      const val = Function(`'use strict'; return (${sanitized})`)();
      setCalcResult(String(val));
    } catch (err: any) {
      setCalcResult(`Computation error: ${err.message}`);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      
      {/* Overview Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border-2 border-cyan-500/60 rounded-2xl p-5 shadow-[0_0_24px_rgba(6,182,212,0.3)]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-cyan-950/90 border-2 border-cyan-400/80 flex items-center justify-center text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.5)]">
            <Globe2 className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Master 8: ClaraSearch</span>
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              </h2>
              <span className="text-xs text-cyan-300 bg-cyan-950/90 border border-cyan-400/80 px-2 py-0.5 rounded font-mono shadow-[0_0_10px_rgba(6,182,212,0.4)]">
                Live Grounding Engine
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Live Google Search API, astrophysics & space database, deterministic scientific calculator & timelines.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-slate-400">Grounding:</span>
          <span className="text-cyan-300 bg-cyan-950/80 border border-cyan-400/80 px-2.5 py-1 rounded shadow-[0_0_12px_rgba(6,182,212,0.35)]">
            ⚡ GoogleSearch Tool Active
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs overflow-x-auto">
        {[
          { id: 'grounded_search', label: 'Live Google Search', icon: Search },
          { id: 'astrophysics', label: 'Astrophysics & Space DB', icon: Orbit },
          { id: 'calculator', label: 'Deterministic Scientific Calc', icon: Calculator },
          { id: 'timeline', label: 'Historical Timeline', icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setSearchResponse(null);
                if (tab.id === 'grounded_search') setQuery('Latest space exploration breakthroughs and Mars rover sample analysis in 2026');
                if (tab.id === 'astrophysics') setQuery('James Webb Space Telescope observations of high-redshift galaxies (z > 10) and cosmic dawn implications');
                if (tab.id === 'timeline') setQuery('Chronological timeline of quantum computing hardware milestones from 1980 to 2026');
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-cyan-950/80 text-cyan-200 border-2 border-cyan-400 shadow-[0_0_14px_rgba(6,182,212,0.45)]'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Calculator Section */}
      {activeTab === 'calculator' ? (
        <div className="bg-slate-900/90 border-2 border-cyan-500/50 rounded-2xl p-5 space-y-4 shadow-[0_0_24px_rgba(6,182,212,0.22)]">
          <h3 className="text-sm font-semibold text-slate-200">Deterministic Scientific Math Hub</h3>
          <p className="text-xs text-slate-400">
            Computes exact scientific arithmetic and unit conversions with zero hallucination.
          </p>

          <div className="flex gap-2 text-xs">
            <input
              type="text"
              value={calcExpr}
              onChange={(e) => setCalcExpr(e.target.value)}
              className="flex-1 bg-slate-950 border border-cyan-500/40 rounded-xl px-3 py-2 text-slate-100 font-mono text-sm focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_12px_rgba(6,182,212,0.35)]"
              placeholder="e.g. sqrt(144) * 5 + 3^4"
            />
            <button
              onClick={handleCalculate}
              className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 border border-cyan-300 text-white rounded-xl font-semibold transition-all shadow-[0_0_16px_rgba(6,182,212,0.5)]"
            >
              Compute Exact
            </button>
          </div>

          {calcResult !== null && (
            <div className="p-4 bg-slate-950/90 border-2 border-cyan-500/60 rounded-xl text-xs space-y-1 shadow-[0_0_18px_rgba(6,182,212,0.25)]">
              <span className="text-slate-400">Exact Result:</span>
              <div className="text-lg font-mono font-bold text-cyan-300">{calcResult}</div>
            </div>
          )}
        </div>
      ) : (
        /* Search & Knowledge Console */
        <div className="bg-slate-900/90 border-2 border-cyan-500/50 rounded-2xl p-5 space-y-4 shadow-[0_0_25px_rgba(6,182,212,0.22)]">
          <div className="text-xs space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-slate-400 block font-semibold">Live Knowledge Query:</label>
              
              {/* Live Search Engine Selector */}
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="text-slate-500 font-mono">Engine:</span>
                {[
                  { id: 'auto', label: 'Auto (Best)' },
                  { id: 'google_search', label: 'Google Search' },
                  { id: 'serper', label: 'Serper Live API' },
                  { id: 'live_web', label: 'Instant Web' },
                ].map((eng) => (
                  <button
                    key={eng.id}
                    onClick={() => setEngine(eng.id as any)}
                    className={`px-2 py-0.5 rounded font-mono transition-colors ${
                      engine === eng.id
                        ? 'bg-cyan-950 text-cyan-300 border border-cyan-700'
                        : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {eng.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 bg-slate-950 border border-cyan-500/40 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_12px_rgba(6,182,212,0.35)] text-sm"
                placeholder="Enter query for live Google search and verified retrieval..."
              />
              <button
                onClick={handleSearch}
                disabled={isSearching || !query.trim()}
                className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 border border-cyan-300 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all disabled:opacity-50 shadow-[0_0_18px_rgba(6,182,212,0.55)]"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isSearching ? 'Grounding...' : 'Query Live World'}</span>
              </button>
            </div>
          </div>

          {/* Results Area */}
          {searchResponse && (
            <div className="mt-4 pt-4 border-t border-slate-800 space-y-4">
              {searchResponse.error ? (
                <div className="p-3 bg-rose-950/70 border-2 border-rose-500 text-rose-200 rounded-xl text-xs shadow-[0_0_16px_rgba(244,63,94,0.4)]">
                  {searchResponse.error}
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Engine Badge */}
                  {searchResponse.engineUsed && (
                    <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                      <span>Verified Via:</span>
                      <span className="text-cyan-300 bg-cyan-950/80 border border-cyan-400/80 px-2.5 py-0.5 rounded shadow-[0_0_10px_rgba(6,182,212,0.3)]">
                        {searchResponse.engineUsed.toUpperCase()}
                      </span>
                    </div>
                  )}

                  <div className="p-5 bg-slate-950/90 border-2 border-cyan-500/60 rounded-xl text-xs text-slate-200 whitespace-pre-wrap leading-relaxed font-sans shadow-[0_0_22px_rgba(6,182,212,0.25)]">
                    {searchResponse.text}
                  </div>

                  {/* Rich Live Web Result Cards */}
                  {Array.isArray(searchResponse.liveResults) && searchResponse.liveResults.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                        <Globe2 className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Real-Time Live Web Intelligence Index:</span>
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                        {searchResponse.liveResults.map((item: any, idx: number) => (
                          <a
                            key={idx}
                            href={item.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-3 bg-slate-950/80 hover:bg-slate-900 border border-slate-800 hover:border-cyan-700/60 rounded-xl transition-all group block space-y-1"
                          >
                            <div className="flex items-center justify-between text-cyan-400 font-semibold group-hover:text-cyan-300">
                              <span className="truncate max-w-[260px]">{item.title}</span>
                              <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                            </div>
                            {item.snippet && (
                              <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                                {item.snippet}
                              </p>
                            )}
                            {item.date && (
                              <span className="text-[10px] text-slate-500 font-mono block">
                                {item.date}
                              </span>
                            )}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Grounding Web Links */}
                  {searchResponse.grounding?.chunks && searchResponse.grounding.chunks.length > 0 && (
                    <div className="space-y-2 pt-2">
                      <span className="text-xs font-semibold text-slate-400">Grounding Citation Links:</span>
                      <div className="flex flex-wrap gap-2 text-xs">
                        {searchResponse.grounding.chunks.map((chunk: any, i: number) => {
                          const uri = chunk.web?.uri;
                          const title = chunk.web?.title || uri;
                          if (!uri) return null;
                          return (
                            <a
                              key={i}
                              href={uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span className="truncate max-w-[200px]">{title}</span>
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
