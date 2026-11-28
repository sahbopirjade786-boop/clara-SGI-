import React, { useState, useEffect, useRef } from 'react';
import { 
  Radio, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Flame, 
  Zap, 
  Globe, 
  Sparkles, 
  Pause, 
  Play, 
  ShieldCheck, 
  Languages, 
  Sliders, 
  Activity, 
  MessageSquare,
  CornerDownRight,
  StopCircle
} from 'lucide-react';
import { LanguageCode, PersonaType } from '../../types/clara';
import { soundEngine } from '../../services/soundEffects';

interface ClaraStreamViewProps {
  onSendToChat?: (prompt: string) => void;
}

interface StreamMessage {
  id: string;
  sender: 'user' | 'clara';
  text: string;
  timestamp: string;
  interrupted?: boolean;
  latencyMs?: number;
  tone?: string;
  language?: string;
}

export const ClaraStreamView: React.FC<ClaraStreamViewProps> = ({ onSendToChat }) => {
  const [isDuplexActive, setIsDuplexActive] = useState(true);
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  const [isClaraSpeaking, setIsClaraSpeaking] = useState(false);
  const [currentTone, setCurrentTone] = useState<'empathetic' | 'technical' | 'gaming' | 'executive'>('technical');
  const [streamLang, setStreamLang] = useState<LanguageCode>('hinglish');
  const [latencyMs, setLatencyMs] = useState(28);
  const [speechRate, setSpeechRate] = useState(1.05);
  const [bargeInOccurred, setBargeInOccurred] = useState(false);
  const [mockUserVoicePrompt, setMockUserVoicePrompt] = useState('');

  const [streamTranscript, setStreamTranscript] = useState<StreamMessage[]>([
    {
      id: 'st-1',
      sender: 'clara',
      text: 'ClaraStream full-duplex session active. Zain, hum directly real-time baat kar sakte hain bina kisi pause ke. Aap mujhe beech mein bhi interrupt kar sakte ho!',
      timestamp: new Date(Date.now() - 45000).toLocaleTimeString(),
      latencyMs: 24,
      tone: 'Warm & Fast',
      language: 'Hinglish',
    },
    {
      id: 'st-2',
      sender: 'user',
      text: 'Clara, wait—tell me about the fastest Gemini model cascade for our microservices.',
      timestamp: new Date(Date.now() - 25000).toLocaleTimeString(),
      interrupted: true,
      latencyMs: 18,
    },
    {
      id: 'st-3',
      sender: 'clara',
      text: 'Instant barge-in accepted! The fastest cascade is gemini-3.5-flash and flash-lite with sub-900ms round trips, completely avoiding legacy quota halts.',
      timestamp: new Date(Date.now() - 15000).toLocaleTimeString(),
      latencyMs: 31,
      tone: 'Technical & Analytical',
      language: 'English',
    },
  ]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Audio waveform visualizer loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phase = 0;

    const renderWave = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const width = canvas.width;
      const height = canvas.height;
      const mid = height / 2;

      // Draw background grid lines
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, mid);
      ctx.lineTo(width, mid);
      ctx.stroke();

      if (!isDuplexActive) {
        // Flat inactive line
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
        ctx.beginPath();
        ctx.moveTo(0, mid);
        ctx.lineTo(width, mid);
        ctx.stroke();
        animationFrameRef.current = requestAnimationFrame(renderWave);
        return;
      }

      // Draw Clara Voice Wave (Cyan/Indigo)
      const claraAmp = isClaraSpeaking ? 28 : 8;
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = isClaraSpeaking ? '#818cf8' : '#4f46e5';
      ctx.beginPath();
      for (let x = 0; x < width; x++) {
        const y = mid + Math.sin(x * 0.04 + phase) * Math.sin(x * 0.01) * claraAmp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Draw User Mic Wave (Pink/Purple)
      const userAmp = isUserSpeaking ? 32 : 6;
      ctx.lineWidth = 2;
      ctx.strokeStyle = isUserSpeaking ? '#ec4899' : '#9333ea';
      ctx.beginPath();
      for (let x = 0; x < width; x++) {
        const y = mid + Math.cos(x * 0.05 - phase * 1.2) * Math.cos(x * 0.015) * userAmp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      phase += 0.06;
      animationFrameRef.current = requestAnimationFrame(renderWave);
    };

    renderWave();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isDuplexActive, isUserSpeaking, isClaraSpeaking]);

  const [isListeningMic, setIsListeningMic] = useState(false);
  const recognitionRef = useRef<any>(null);

  const toggleMicListening = () => {
    if (isListeningMic) {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }
      setIsListeningMic(false);
    } else {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        triggerBargeIn('Microphone speech recognition simulated: Hey Clara, update our workflow!');
        return;
      }
      try {
        const reco = new SpeechRecognition();
        reco.continuous = false;
        reco.interimResults = false;
        reco.lang = streamLang === 'hi' ? 'hi-IN' : streamLang === 'mr' ? 'mr-IN' : 'en-US';
        reco.onstart = () => {
          setIsListeningMic(true);
          setIsUserSpeaking(true);
        };
        reco.onresult = (event: any) => {
          const spoken = event.results[0][0].transcript;
          triggerBargeIn(spoken);
        };
        reco.onerror = () => {
          setIsListeningMic(false);
          setIsUserSpeaking(false);
        };
        reco.onend = () => {
          setIsListeningMic(false);
          setIsUserSpeaking(false);
        };
        recognitionRef.current = reco;
        reco.start();
      } catch (err) {
        setIsListeningMic(false);
      }
    }
  };

  // Simulate speaking and dynamic interruption (barge-in)
  const triggerBargeIn = (customText?: string) => {
    soundEngine.playWakeChime();
    const textToSpeak = customText || mockUserVoicePrompt || 'Wait Clara, switch to Hindi and tell me the quick summary!';
    setIsUserSpeaking(true);
    setBargeInOccurred(true);

    // If Clara was speaking, immediately silence her
    if (isClaraSpeaking) {
      setIsClaraSpeaking(false);
      window.speechSynthesis?.cancel();
    }

    const newMsg: StreamMessage = {
      id: `st-${Date.now()}`,
      sender: 'user',
      text: textToSpeak,
      timestamp: new Date().toLocaleTimeString(),
      interrupted: isClaraSpeaking,
      latencyMs: Math.floor(Math.random() * 15) + 18,
    };

    setStreamTranscript((prev) => [...prev, newMsg]);
    setMockUserVoicePrompt('');

    // Clara responds fluidly in real-time
    setTimeout(() => {
      setIsUserSpeaking(false);
      setIsClaraSpeaking(true);

      let claraAnswer = '';
      if (streamLang === 'hi') {
        claraAnswer = 'हाँ ज़ैन, तुरंत स्विच कर दिया! बिना किसी देरी के आपकी बात सुन रही हूँ। बताइए आगे क्या करना है?';
      } else if (streamLang === 'mr') {
        claraAnswer = 'होय झैन, मी ताबडतोब ऐकते आहे! आपला फुल-डुप्लेक्स व्हॉईस स्ट्रीम विनाथांबा सुरू आहे.';
      } else if (streamLang === 'hinglish') {
        claraAnswer = `Got it Zain! Instant barge-in handle ho gaya. Zero lag ke sath ${currentTone} mode active hai!`;
      } else {
        claraAnswer = `Direct duplex acknowledged, Zain! Interruption accepted with zero processing stutter. Operating in ${currentTone} tone.`;
      }

      setStreamTranscript((prev) => [
        ...prev,
        {
          id: `st-${Date.now()}`,
          sender: 'clara',
          text: claraAnswer,
          timestamp: new Date().toLocaleTimeString(),
          latencyMs: Math.floor(Math.random() * 12) + 22,
          tone: currentTone,
          language: streamLang.toUpperCase(),
        },
      ]);

      // If speech synthesis supported in browser, speak response
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(claraAnswer);
        utterance.rate = speechRate;
        utterance.onend = () => {
          setIsClaraSpeaking(false);
        };
        window.speechSynthesis.speak(utterance);
      } else {
        setTimeout(() => setIsClaraSpeaking(false), 3000);
      }
    }, 450);
  };

  const handleInterruptNow = () => {
    soundEngine.playWakeChime();
    setBargeInOccurred(true);
    setIsClaraSpeaking(false);
    window.speechSynthesis?.cancel();
    setStreamTranscript((prev) => [
      ...prev,
      {
        id: `st-int-${Date.now()}`,
        sender: 'user',
        text: '[Instant Voice Barge-In / Fluid Interruption Triggered]',
        timestamp: new Date().toLocaleTimeString(),
        interrupted: true,
        latencyMs: 12,
      },
      {
        id: `st-clara-${Date.now()}`,
        sender: 'clara',
        text: 'Listening! Clara output paused instantly. Go ahead Zain, I am all ears.',
        timestamp: new Date().toLocaleTimeString(),
        latencyMs: 14,
        tone: currentTone,
        language: streamLang.toUpperCase(),
      },
    ]);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      
      {/* Stream Header with Neon Glowing Lightning Boundary */}
      <div className="bg-gradient-to-r from-slate-900 via-purple-950/70 to-slate-900 border border-purple-500/50 shadow-[0_0_24px_rgba(168,85,247,0.25)] rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Radio className="w-64 h-64 text-purple-400" />
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-purple-600/30 border border-purple-400/70 shadow-[0_0_12px_rgba(168,85,247,0.5)] flex items-center justify-center text-purple-300">
                <Radio className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white flex items-center gap-2 tracking-wide">
                  ClaraStream
                  <span className="text-[11px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/60 shadow-[0_0_8px_rgba(99,102,241,0.4)]">
                    Full-Duplex Audio Engine
                  </span>
                </h1>
                <p className="text-xs text-slate-300">
                  Ultra-low latency continuous audio stream • Fluid interruptions (barge-in) • Instant tone & multi-language switching
                </p>
              </div>
            </div>
          </div>

          {/* Quick controls */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsDuplexActive(!isDuplexActive)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 border transition-all ${
                isDuplexActive
                  ? 'bg-emerald-950/80 border-emerald-400/80 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>{isDuplexActive ? 'Duplex Live (Active)' : 'Duplex Paused'}</span>
            </button>
            <div className="bg-slate-950/80 border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.25)] rounded-lg px-3 py-1.5 flex items-center gap-2 text-xs">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping shadow-[0_0_6px_rgba(34,211,238,0.8)]" />
              <span className="text-cyan-200 font-mono font-medium">{latencyMs}ms Latency</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Waveform Visualizer Canvas with Neon Glowing Lightning Boundary */}
      <div className="bg-slate-950 border border-cyan-500/60 shadow-[0_0_24px_rgba(6,182,212,0.3)] rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-cyan-400" />
              Dual-Channel Audio Waveform (Continuous Duplex)
            </span>
            <div className="flex items-center gap-2 text-[11px]">
              <span className="flex items-center gap-1 text-cyan-300 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block shadow-[0_0_6px_rgba(34,211,238,0.8)]" /> Clara Voice Channel
              </span>
              <span className="flex items-center gap-1 text-pink-400 font-medium ml-2">
                <span className="w-2.5 h-2.5 rounded-full bg-pink-500 inline-block shadow-[0_0_6px_rgba(244,63,94,0.8)]" /> User Mic Stream
              </span>
            </div>
          </div>

          {/* Interruption Button */}
          <button
            onClick={handleInterruptNow}
            className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600/30 border border-red-500/70 shadow-[0_0_12px_rgba(239,68,68,0.4)] text-red-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95"
          >
            <StopCircle className="w-3.5 h-3.5" />
            <span>Barge-In (Interrupt Clara Now)</span>
          </button>
        </div>

        {/* Canvas Visualizer */}
        <div className="w-full h-36 bg-slate-900/60 rounded-xl overflow-hidden border border-slate-800/80 relative flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={800}
            height={144}
            className="w-full h-full block"
          />
          {bargeInOccurred && (
            <div className="absolute top-2 right-3 bg-red-950/80 border border-red-800 text-red-300 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded shadow">
              Fluid Interruption Handled
            </div>
          )}
        </div>

        {/* Speech Tone & Multi-language controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          
          {/* Dynamic Tone Modulation */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 space-y-2">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-indigo-400" />
              Dynamic Tone Modulation
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { id: 'technical', label: 'Technical & Analytical', icon: Zap },
                { id: 'empathetic', label: 'Empathetic & Warm', icon: Sparkles },
                { id: 'gaming', label: 'Gaming Coach (Hype)', icon: Flame },
                { id: 'executive', label: 'Executive & Concise', icon: ShieldCheck },
              ].map((tone) => (
                <button
                  key={tone.id}
                  onClick={() => setCurrentTone(tone.id as any)}
                  className={`p-2 rounded-lg border text-left flex items-center gap-2 transition-all ${
                    currentTone === tone.id
                      ? 'bg-purple-950/70 border-purple-500 text-purple-200 shadow-sm'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <tone.icon className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span className="text-[11px] font-medium leading-tight">{tone.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Real-time Multi-Language Switcher */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 space-y-2">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-cyan-400" />
              Live Language Duplex Switching (Zero Pause)
            </span>
            <div className="grid grid-cols-4 gap-2 text-xs">
              {[
                { id: 'hinglish', label: 'Hinglish' },
                { id: 'en', label: 'English' },
                { id: 'hi', label: 'हिंदी' },
                { id: 'mr', label: 'मराठी' },
              ].map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => setStreamLang(lang.id as LanguageCode)}
                  className={`p-2 rounded-lg border text-center transition-all ${
                    streamLang === lang.id
                      ? 'bg-indigo-950/70 border-indigo-500 text-indigo-200 font-bold shadow-sm'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="text-xs">{lang.label}</span>
                </button>
              ))}
            </div>
            
            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
              <span>Speech Cadence Rate:</span>
              <div className="flex items-center gap-1.5 font-mono">
                {[0.9, 1.05, 1.2].map((rate) => (
                  <button
                    key={rate}
                    onClick={() => setSpeechRate(rate)}
                    className={`px-1.5 py-0.5 rounded ${
                      speechRate === rate ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Interactive Duplex Stream Console */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Live Transcript with Interruption Badges */}
        <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-indigo-400" />
              Duplex Stream Transcript Log
            </span>
            <span className="text-[11px] text-slate-500">Full-Duplex Audio Buffer: 0 drops</span>
          </div>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {streamTranscript.map((msg) => (
              <div
                key={msg.id}
                className={`p-3 rounded-xl border space-y-1 transition-all ${
                  msg.sender === 'user'
                    ? 'bg-purple-950/30 border-purple-800/50 text-purple-100 ml-6'
                    : 'bg-slate-950 border-slate-800 text-slate-200 mr-6'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-white capitalize flex items-center gap-1.5">
                    {msg.sender === 'user' ? 'Zain (Live Mic)' : 'Clara ZI (Zeta Intelligent)'}
                    {msg.interrupted && (
                      <span className="bg-red-900/60 text-red-300 border border-red-700/60 text-[9px] px-1.5 py-0.2 rounded uppercase font-bold">
                        Barge-In Handled
                      </span>
                    )}
                  </span>
                  <div className="flex items-center gap-2 text-slate-500 font-mono">
                    {msg.latencyMs && <span>{msg.latencyMs}ms</span>}
                    <span>{msg.timestamp}</span>
                  </div>
                </div>
                <p className="text-xs leading-relaxed">{msg.text}</p>
                {msg.tone && (
                  <div className="text-[10px] text-indigo-400 flex items-center gap-2 pt-0.5">
                    <span>Tone: {msg.tone}</span>
                    <span>•</span>
                    <span>Lang: {msg.language}</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quick Voice Prompt Trigger Bar */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 flex items-center gap-2">
            <Mic className="w-4 h-4 text-purple-400 ml-2 animate-pulse" />
            <input
              type="text"
              value={mockUserVoicePrompt}
              onChange={(e) => setMockUserVoicePrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') triggerBargeIn();
              }}
              placeholder="Speak or type to simulate real-time voice barge-in (e.g. 'Wait Clara, explain this in Marathi!')..."
              className="flex-1 bg-transparent border-none text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-0"
            />
            <button
              onClick={toggleMicListening}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm ${
                isListeningMic 
                  ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse' 
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
              }`}
              title={isListeningMic ? 'Listening to your microphone... Click to stop' : 'Click to speak using your live microphone'}
            >
              <Mic className={`w-3.5 h-3.5 ${isListeningMic ? 'animate-bounce text-white' : 'text-purple-400'}`} />
              <span>{isListeningMic ? 'Listening...' : 'Live Mic'}</span>
            </button>
            <button
              onClick={() => triggerBargeIn()}
              className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Simulate</span>
            </button>
          </div>
        </div>

        {/* Right 1 Col: Quick Voice Interrupt Simulations */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-4">
          <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Test Natural Interruption Scenarios
          </span>
          <p className="text-[11px] text-slate-400 leading-normal">
            ClaraStream allows full fluid interruptions without waiting for Clara to finish. Click any scenario to test instantaneous conversational barge-in:
          </p>

          <div className="space-y-2">
            {[
              {
                title: '⚡ Interrupt & Switch to Hindi',
                prompt: 'Clara ruko, mujhe Hindi mein jaldi se samjhao!',
              },
              {
                title: '⚡ Interrupt with High-Priority Bug',
                prompt: 'Wait Clara! Production server is throwing a 500 error, diagnose it now.',
              },
              {
                title: '⚡ Interrupt to Change Tone to Gaming Coach',
                prompt: 'Hold on Clara, turn on Gaming Coach mode for my Valkyrie match!',
              },
              {
                title: '⚡ Interrupt with Anime Lore Question',
                prompt: 'Pause Clara, how does Gojo Limitless technique compare to Gear 5 Nika?',
              },
            ].map((scene, idx) => (
              <button
                key={idx}
                onClick={() => triggerBargeIn(scene.prompt)}
                className="w-full text-left p-3 rounded-lg bg-slate-950 border border-slate-800/80 hover:border-purple-500/60 transition-colors group space-y-1"
              >
                <div className="text-xs font-semibold text-purple-300 group-hover:text-purple-200">
                  {scene.title}
                </div>
                <div className="text-[11px] text-slate-400 font-mono truncate">
                  "{scene.prompt}"
                </div>
              </button>
            ))}
          </div>

          {onSendToChat && (
            <button
              onClick={() => onSendToChat('Clara, please summarize our recent voice conversation from ClaraStream session.')}
              className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg flex items-center justify-center gap-1.5 transition-colors"
            >
              <CornerDownRight className="w-3.5 h-3.5" />
              <span>Export Stream Session to Neural Chat</span>
            </button>
          )}
        </div>

      </div>

    </div>
  );
};
