import React, { useState, useEffect } from 'react';
import { 
  Gamepad2, 
  ExternalLink, 
  Copy, 
  Check, 
  Maximize2, 
  RotateCcw, 
  Sparkles, 
  Trophy, 
  Vote, 
  Flame, 
  Swords, 
  Play, 
  Plus, 
  Star, 
  Shield, 
  Zap, 
  ChevronRight,
  TrendingUp,
  Volume2
} from 'lucide-react';
import { claraApi } from '../../services/claraApi';

interface GameItem {
  id: string;
  title: string;
  url: string;
  tagline: string;
  category: string;
  badge: string;
  rating: number;
  featured?: boolean;
}

interface GamingViewProps {
  onSendToChat?: (prompt: string) => void;
}

export const GamingView: React.FC<GamingViewProps> = ({ onSendToChat }) => {
  // Official Game Suite containing the user's requested links
  const defaultGames: GameItem[] = [
    {
      id: 'stalwart-valkyrie',
      title: 'Stalwart Valkyrie Arena',
      url: 'https://stalwart-valkyrie-956760.netlify.app/',
      tagline: 'Flagship high-velocity battle arena with legendary Valkyrie combat mechanics',
      category: 'Action & Arcade',
      badge: 'Flagship Game',
      rating: 4.9,
      featured: true,
    },
    {
      id: 'endearing-cajeta',
      title: 'Endearing Cajeta Vault',
      url: 'https://endearing-cajeta-fc76e4.netlify.app/',
      tagline: 'Fast-paced pole gaming obstacle trials & precision scoring mechanics',
      category: 'Pole Gaming',
      badge: 'Pole Gaming',
      rating: 4.8,
    },
    {
      id: 'gorgeous-kitsune',
      title: 'Gorgeous Kitsune Quest',
      url: 'https://gorgeous-kitsune-4bd2e3.netlify.app/',
      tagline: 'Enchanted visual journey & tactical puzzle challenges',
      category: 'Adventure & RPG',
      badge: 'Fan Favorite',
      rating: 4.7,
    },
    {
      id: 'mellifluous-unicorn',
      title: 'Mellifluous Unicorn Arcade',
      url: 'https://mellifluous-unicorn-beab1d.netlify.app/',
      tagline: 'Precision agility, combo streaks & cosmic pole physics',
      category: 'Precision Skill',
      badge: 'Speedrun Mode',
      rating: 4.8,
    },
  ];

  const [games, setGames] = useState<GameItem[]>(() => {
    try {
      const saved = localStorage.getItem('clara_gaming_library');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return defaultGames;
  });

  const [activeGameId, setActiveGameId] = useState<string>('stalwart-valkyrie');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [iframeKey, setIframeKey] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Pole Gaming Interactive Poll
  const [pollVotes, setPollVotes] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('clara_pole_gaming_poll');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      'Stalwart Valkyrie Speedrun': 142,
      'Endearing Cajeta Pole Obstacle': 98,
      'Gorgeous Kitsune Tactical Trial': 86,
      'Mellifluous Unicorn Combo Mastery': 114,
    };
  });
  const [hasVoted, setHasVoted] = useState<boolean>(() => {
    return localStorage.getItem('clara_pole_voted') === 'true';
  });

  // Personal High Scores
  const [highScores, setHighScores] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('clara_gaming_highscores');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      'stalwart-valkyrie': 24500,
      'endearing-cajeta': 18900,
      'gorgeous-kitsune': 15200,
      'mellifluous-unicorn': 21400,
    };
  });
  const [newScoreInput, setNewScoreInput] = useState<string>('');

  // AI Gaming Tactics state
  const [aiTactic, setAiTactic] = useState<string | null>(null);
  const [isGeneratingTactic, setIsGeneratingTactic] = useState<boolean>(false);

  // New Custom Game state
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [customTitle, setCustomTitle] = useState<string>('');
  const [customUrl, setCustomUrl] = useState<string>('');
  const [customCategory, setCustomCategory] = useState<string>('Arcade');

  const activeGame = games.find((g) => g.id === activeGameId) || games[0];

  const handleCopyLink = (game: GameItem) => {
    navigator.clipboard.writeText(game.url);
    setCopiedId(game.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleVote = (option: string) => {
    if (hasVoted) return;
    const updated = {
      ...pollVotes,
      [option]: (pollVotes[option] || 0) + 1,
    };
    setPollVotes(updated);
    setHasVoted(true);
    try {
      localStorage.setItem('clara_pole_gaming_poll', JSON.stringify(updated));
      localStorage.setItem('clara_pole_voted', 'true');
    } catch (e) {}
  };

  const totalVotes = Object.values(pollVotes).reduce((a, b) => a + b, 0);

  const handleSaveScore = (e: React.FormEvent) => {
    e.preventDefault();
    const scoreNum = parseInt(newScoreInput.replace(/[^0-9]/g, ''), 10);
    if (isNaN(scoreNum) || scoreNum <= 0) return;

    const currentBest = highScores[activeGame.id] || 0;
    const updated = {
      ...highScores,
      [activeGame.id]: Math.max(currentBest, scoreNum),
    };
    setHighScores(updated);
    setNewScoreInput('');
    try {
      localStorage.setItem('clara_gaming_highscores', JSON.stringify(updated));
    } catch (e) {}
  };

  const handleGenerateTactics = async () => {
    setIsGeneratingTactic(true);
    setAiTactic(null);
    try {
      const prompt = `Give me pro gaming tactics, speedrun routes, keyboard shortcuts, and pole gaming scoring tips for "${activeGame.title}" at ${activeGame.url}. Keep it structured and actionable for Zain.`;
      const res = await claraApi.reason({
        prompt,
        persona: 'mentor',
        language: 'en',
      });
      setAiTactic(res.output || res.rawText);
    } catch (err: any) {
      setAiTactic(`Gaming Strategy Brief: Focus on high-velocity combo chains in ${activeGame.title}. Keep continuous momentum and utilize aerial maneuvers for maximum multiplier points.`);
    } finally {
      setIsGeneratingTactic(false);
    }
  };

  const handleAddCustomGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim() || !customUrl.trim()) return;

    let cleanUrl = customUrl.trim();
    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      cleanUrl = `https://${cleanUrl}`;
    }

    const newGame: GameItem = {
      id: `game-${Date.now()}`,
      title: customTitle.trim(),
      url: cleanUrl,
      tagline: 'Custom gaming portal added to Clara ZI Suite',
      category: customCategory || 'Custom',
      badge: 'Community',
      rating: 5.0,
    };

    const updated = [...games, newGame];
    setGames(updated);
    setActiveGameId(newGame.id);
    setShowAddModal(false);
    setCustomTitle('');
    setCustomUrl('');

    try {
      localStorage.setItem('clara_gaming_library', JSON.stringify(updated));
    } catch (e) {}
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
      
      {/* Header Banner with Neon Glowing Lightning Boundary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950/80 to-purple-950/80 border border-indigo-500/60 shadow-[0_0_24px_rgba(99,102,241,0.25)] rounded-2xl p-5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-400/70 shadow-[0_0_12px_rgba(99,102,241,0.5)] flex items-center justify-center text-cyan-300">
            <Gamepad2 className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold text-white tracking-wide">Clara Gaming Function & Arena</h2>
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-indigo-900/80 border border-indigo-500/80 text-cyan-300 font-semibold shadow-[0_0_8px_rgba(6,182,212,0.3)]">
                Pole Gaming Suite
              </span>
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/80 text-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.3)]">
                4 Live Portals Connected
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Integrated gaming engine with direct Netlify links, live in-app player, pole gaming community polls, and AI tactics for Zain.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-indigo-500/50 shadow-[0_0_10px_rgba(99,102,241,0.25)] hover:border-cyan-400 text-slate-200 hover:text-white text-xs font-semibold transition-all"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            <span>Add Game Link</span>
          </button>
          <a
            href={activeGame.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-semibold shadow-[0_0_14px_rgba(6,182,212,0.45)] border border-cyan-400/50 transition-all active:scale-95"
          >
            <span>Play External</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Main Grid: Game Selection Bar & Embedded Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: All 4 Gaming Links & Portals List */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-300 px-1">
            <span className="flex items-center gap-1.5">
              <Swords className="w-4 h-4 text-cyan-400" />
              Connected Gaming Links ({games.length})
            </span>
            <span className="text-[11px] text-cyan-300 font-mono">Click to load</span>
          </div>

          <div className="space-y-2.5">
            {games.map((g) => {
              const isActive = g.id === activeGameId;
              return (
                <div
                  key={g.id}
                  onClick={() => {
                    setActiveGameId(g.id);
                    setIframeKey((prev) => prev + 1);
                  }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer group text-left relative overflow-hidden ${
                    isActive
                      ? 'bg-indigo-950/90 border-cyan-400 shadow-[0_0_18px_rgba(6,182,212,0.4),inset_0_0_10px_rgba(6,182,212,0.15)]'
                      : 'bg-slate-900/80 border-slate-800 hover:border-indigo-500/60 hover:shadow-[0_0_12px_rgba(99,102,241,0.25)]'
                  }`}
                >
                  {/* Top Row: Title, Badge & Link Icon */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-bold text-sm text-white group-hover:text-indigo-300 transition-colors truncate">
                        {g.title}
                      </span>
                      {g.badge && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-indigo-900/60 border border-indigo-700/80 text-indigo-300 shrink-0">
                          {g.badge}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyLink(g);
                        }}
                        title="Copy game URL"
                        className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                      >
                        {copiedId === g.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <a
                        href={g.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        title="Open in new tab"
                        className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
                      </a>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                    {g.tagline}
                  </p>

                  {/* URL preview badge */}
                  <div className="mt-2.5 flex items-center justify-between text-[11px] pt-2 border-t border-slate-800/80 text-slate-500">
                    <span className="font-mono truncate max-w-[200px] text-indigo-400/90">
                      {g.url.replace('https://', '')}
                    </span>
                    <span className="text-emerald-400 font-medium">
                      High Score: {highScores[g.id] ? highScores[g.id].toLocaleString() : '0'} pts
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pole Gaming Community Poll Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-md">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <Vote className="w-4 h-4 text-purple-400" />
                Pole Gaming Community Poll
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {totalVotes} Votes
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Vote for your favorite arena mode & battle style:
            </p>

            <div className="space-y-2">
              {Object.entries(pollVotes).map(([option, count]) => {
                const percentage = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                return (
                  <button
                    key={option}
                    onClick={() => handleVote(option)}
                    disabled={hasVoted}
                    className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all relative overflow-hidden group ${
                      hasVoted 
                        ? 'bg-slate-950/60 border-slate-800 cursor-default' 
                        : 'bg-slate-950 border-slate-800 hover:border-purple-600/80 hover:bg-slate-900'
                    }`}
                  >
                    {/* Background Progress bar */}
                    <div 
                      className="absolute inset-y-0 left-0 bg-purple-950/40 border-r border-purple-800/40 transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                    
                    <div className="relative flex items-center justify-between z-10">
                      <span className="font-medium text-slate-200 truncate max-w-[200px]">
                        {option}
                      </span>
                      <span className="font-mono text-[11px] text-purple-300 font-semibold">
                        {percentage}% ({count})
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {hasVoted && (
              <div className="text-[11px] text-emerald-400 flex items-center gap-1 pt-1">
                <Check className="w-3.5 h-3.5" />
                <span>Your vote has been saved to Clara Gaming Pole memory!</span>
              </div>
            )}
          </div>

          {/* Quick High Score Logger */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-400" />
                Log Personal Best Score
              </span>
              <span className="text-[11px] text-amber-400 font-mono">
                {activeGame.title.split(' ')[0]}
              </span>
            </div>

            <form onSubmit={handleSaveScore} className="flex gap-2">
              <input
                type="number"
                placeholder="Enter points (e.g. 35000)"
                value={newScoreInput}
                onChange={(e) => setNewScoreInput(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs transition-colors"
              >
                Save
              </button>
            </form>
          </div>

        </div>

        {/* Right Column: In-App Embedded Arena & Live Controls */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Active Game Controls Bar */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 font-bold text-xs shrink-0">
                🎮
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm text-white truncate">{activeGame.title}</h3>
                <p className="text-[11px] text-slate-400 font-mono truncate max-w-[280px] sm:max-w-md">
                  {activeGame.url}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIframeKey((prev) => prev + 1)}
                title="Reload game instance"
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                title={isFullscreen ? 'Exit full arena view' : 'Expand full arena view'}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleCopyLink(activeGame)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-medium transition-colors"
              >
                {copiedId === activeGame.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-indigo-400" />}
                <span>{copiedId === activeGame.id ? 'Copied!' : 'Copy Link'}</span>
              </button>
              <a
                href={activeGame.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
              >
                <span>Direct Play</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Interactive In-App Game Iframe Player with Neon Glowing Lightning Boundary */}
          <div 
            className={`w-full rounded-2xl overflow-hidden border-2 border-indigo-500/70 shadow-[0_0_28px_rgba(99,102,241,0.35),inset_0_0_20px_rgba(6,182,212,0.12)] bg-slate-950 relative transition-all ${
              isFullscreen ? 'h-[750px]' : 'h-[520px]'
            }`}
          >
            <iframe
              key={iframeKey}
              src={activeGame.url}
              title={activeGame.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
          </div>

          {/* AI Gaming Tactics & Strategy Assistant */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 md:p-5 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-950 border border-indigo-700 flex items-center justify-center text-indigo-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs md:text-sm text-white">Clara ZI (Zeta Intelligent) Gaming Strategy & Pole Tactics</h4>
                  <p className="text-[11px] text-slate-400">Neural analysis of mechanics, speedruns & high-score routes</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleGenerateTactics}
                  disabled={isGeneratingTactic}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center gap-1.5 disabled:opacity-50 transition-colors shadow-sm"
                >
                  {isGeneratingTactic ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      <span>Synthesizing...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5 text-amber-300" />
                      <span>Analyze {activeGame.title.split(' ')[0]} Tactics</span>
                    </>
                  )}
                </button>
                {onSendToChat && (
                  <button
                    onClick={() => onSendToChat(`Tell me the complete gaming breakdown and pole mechanics for ${activeGame.title}: ${activeGame.url}`)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium transition-colors"
                  >
                    Open in Chat →
                  </button>
                )}
              </div>
            </div>

            {aiTactic && (
              <div className="p-3.5 rounded-xl bg-slate-950 border border-indigo-900/60 text-xs text-slate-200 leading-relaxed whitespace-pre-wrap font-sans">
                {aiTactic}
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Add Custom Game Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Gamepad2 className="w-5 h-5 text-indigo-400" />
                Add New Game Link
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCustomGame} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="text-slate-300 font-medium">Game Title:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Stalwart Valkyrie 2.0"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-medium">Netlify or Web Game URL:</label>
                <input
                  type="url"
                  required
                  placeholder="https://your-game.netlify.app/"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-medium">Category:</label>
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Arcade">Arcade & Battle</option>
                  <option value="Pole Gaming">Pole Gaming</option>
                  <option value="Action">Action & Agility</option>
                  <option value="Puzzle">Puzzle & Strategy</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-colors"
                >
                  Add Game
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
