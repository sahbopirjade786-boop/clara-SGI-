import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Mic, Volume2, Download } from 'lucide-react';
import { AudioVoiceNoteData } from '../types/clara';
import { voiceEngine } from '../services/voiceService';

interface VoiceNoteBubbleProps {
  voiceNote: AudioVoiceNoteData;
  isUser: boolean;
}

export const VoiceNoteBubble: React.FC<VoiceNoteBubbleProps> = ({ voiceNote, isUser }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(voiceNote.durationSeconds || 0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Static waveform bar heights (normalized 0 to 1) for aesthetic audio visualization
  const waveBars = [
    25, 40, 65, 30, 85, 45, 70, 95, 35, 60, 
    80, 50, 90, 75, 40, 60, 85, 30, 55, 70, 
    90, 45, 65, 35, 80, 50, 70, 40
  ];

  const audioSrc = voiceNote.audioBlobUrl || voiceNote.base64;
  const isSpeechSynthMode = !audioSrc && Boolean(voiceNote.transcription);

  useEffect(() => {
    if (voiceNote.durationSeconds && voiceNote.durationSeconds > 0) {
      setDuration(voiceNote.durationSeconds);
    }
  }, [voiceNote.durationSeconds]);

  useEffect(() => {
    return () => {
      if (synthTimerRef.current) clearInterval(synthTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioSrc) return;

    const handleLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration) && audio.duration > 0) {
        setDuration(Math.max(1, Math.round(audio.duration)));
      }
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [audioSrc]);

  const stopSynthProgress = () => {
    if (synthTimerRef.current) {
      clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const togglePlay = () => {
    if (isSpeechSynthMode && voiceNote.transcription) {
      if (isPlaying) {
        voiceEngine.stopSpeaking();
        stopSynthProgress();
      } else {
        const targetDur = Math.max(2, duration || Math.round(voiceNote.transcription.split(/\s+/).length / 2.4));
        setDuration(targetDur);
        setCurrentTime(0);
        setIsPlaying(true);
        if (synthTimerRef.current) clearInterval(synthTimerRef.current);
        const startedAt = Date.now();
        synthTimerRef.current = setInterval(() => {
          const elapsed = (Date.now() - startedAt) / 1000;
          if (!voiceEngine.currentlySpeakingText && elapsed > 0.6) {
            stopSynthProgress();
            return;
          }
          setCurrentTime(Math.min(targetDur, elapsed));
        }, 200);
        voiceEngine.speak(voiceNote.transcription, 'Kore');
      }
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => {
        setIsPlaying(true);
      }).catch((e) => {
        console.warn('Voice note playback error:', e);
      });
    }
  };

  const cycleSpeed = () => {
    const nextRate = playbackRate === 1 ? 1.5 : playbackRate === 1.5 ? 2 : 1;
    setPlaybackRate(nextRate);
    const audio = audioRef.current;
    if (audio) {
      audio.playbackRate = nextRate;
    }
  };

  const handleSeek = (index: number) => {
    const audio = audioRef.current;
    const effectiveDur = (audio && isFinite(audio.duration) && audio.duration > 0) ? audio.duration : duration;
    if (!audio || !effectiveDur || isSpeechSynthMode) return;
    const seekFraction = index / waveBars.length;
    const seekTime = seekFraction * effectiveDur;
    audio.currentTime = seekTime;
    setCurrentTime(seekTime);
  };

  const formatTime = (secs: number) => {
    if (!secs || !isFinite(secs) || isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressFraction = duration > 0 ? Math.min(1, currentTime / duration) : 0;
  const ext = voiceNote.mimeType?.includes('wav') ? 'wav' : voiceNote.mimeType?.includes('mp3') || voiceNote.mimeType?.includes('mpeg') ? 'mp3' : 'webm';

  return (
    <div className="mb-2 space-y-2 max-w-md">
      {audioSrc && <audio ref={audioRef} src={audioSrc} preload="metadata" />}

      <div 
        className={`rounded-2xl p-3 border transition-all ${
          isUser 
            ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-100' 
            : 'bg-slate-900/90 border-cyan-500/50 text-slate-100'
        }`}
      >
        <div className="flex items-center gap-3">
          {/* Circular Play/Pause Button */}
          <button
            type="button"
            onClick={togglePlay}
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow transition-transform active:scale-95 ${
              isUser
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold'
                : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold'
            }`}
            title={isPlaying ? 'Pause voice note' : 'Play voice note'}
            aria-label={isPlaying ? 'Pause voice note' : 'Play voice note'}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>

          {/* Waveform & Scrubber */}
          <div className="flex-1 space-y-1.5 min-w-[160px]">
            <div className="flex items-center gap-[3px] h-7 cursor-pointer py-1" title="Click to seek">
              {waveBars.map((height, idx) => {
                const barFraction = idx / waveBars.length;
                const isPassed = barFraction <= progressFraction;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSeek(idx)}
                    className="flex-1 h-full flex items-center justify-center focus:outline-none group/bar"
                    aria-label={`Seek to ${Math.round(barFraction * 100)}%`}
                  >
                    <span 
                      style={{ height: `${height}%` }}
                      className={`w-full rounded-full transition-colors ${
                        isPassed 
                          ? (isUser ? 'bg-emerald-400' : 'bg-cyan-400') 
                          : (isUser ? 'bg-emerald-900/60 group-hover/bar:bg-emerald-700' : 'bg-slate-700 group-hover/bar:bg-slate-500')
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Time & Playback Speed Controls */}
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums opacity-85">
              <span>{formatTime(currentTime)} / {formatTime(duration)}</span>
              
              <div className="flex items-center gap-2">
                {!isSpeechSynthMode && (
                  <button
                    type="button"
                    onClick={cycleSpeed}
                    className="px-1.5 py-0.5 rounded bg-slate-900/80 hover:bg-slate-800 text-[10px] font-bold border border-slate-700/80 transition-colors"
                    title="Change playback speed"
                  >
                    {playbackRate}x
                  </button>
                )}
                {audioSrc && (
                  <a
                    href={audioSrc}
                    download={`clara-voice-note.${ext}`}
                    className="text-slate-400 hover:text-white transition-colors"
                    title="Download voice note audio"
                    aria-label="Download voice note audio"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                )}
                <span className={`flex items-center gap-1 text-[10px] font-sans font-semibold ${isUser ? 'text-emerald-300' : 'text-cyan-300'}`}>
                  {isUser ? <Mic className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                  {isUser ? 'Voice Note' : 'Clara Voice Note'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Spoken Transcription Preview for User Voice Notes Only */}
        {isUser && voiceNote.transcription && (
          <div className="mt-2.5 pt-2 border-t border-slate-800/80 text-xs leading-relaxed">
            <span className="text-[10px] font-semibold text-slate-400 block mb-0.5">
              Heard speech:
            </span>
            <p className="italic text-slate-200 font-sans">
              &ldquo;{voiceNote.transcription}&rdquo;
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
