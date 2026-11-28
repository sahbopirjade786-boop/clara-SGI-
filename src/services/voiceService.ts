import { soundEngine } from './soundEffects';
import { claraApi } from './claraApi';

export type VoiceState = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface AudioDeviceInfo {
  deviceId: string;
  label: string;
  kind: 'audioinput' | 'audiooutput';
}

class ClaraVoiceEngine {
  private recognition: any = null;
  private isListening = false;
  private wakeWordActive = false;
  private onWakeWordCallback: ((initialCommand?: string) => void) | null = null;
  private onTranscriptCallback: ((transcript: string, isFinal: boolean) => void) | null = null;
  private onCommandCapturedCallback: ((command: string) => void) | null = null;
  private onStateChangeCallback: ((state: VoiceState) => void) | null = null;
  private currentState: VoiceState = 'idle';
  private activeAudio: HTMLAudioElement | null = null;
  private awaitingCommandAfterWake = false;
  private wakeTimeoutTimer: any = null;
  public currentlySpeakingText: string | null = null;
  private onSpeakingChangeCallback: ((speaking: boolean, text: string | null) => void) | null = null;

  public micPermissionStatus: 'unknown' | 'granted' | 'prompt' | 'denied' | 'unsupported' = 'unknown';
  public availableDevices: AudioDeviceInfo[] = [];
  public selectedInputDeviceId: string = 'default';
  public selectedOutputDeviceId: string = 'default';

  constructor() {
    this.checkPermission();
    this.refreshAudioDevices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        try {
          window.speechSynthesis.getVoices();
        } catch (e) {}
      };
    }
  }

  async checkPermission() {
    if (navigator.permissions && navigator.permissions.query) {
      try {
        const status = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        this.micPermissionStatus = status.state as any;
        status.onchange = () => {
          this.micPermissionStatus = status.state as any;
        };
      } catch (e) {
        this.micPermissionStatus = 'prompt';
      }
    } else {
      this.micPermissionStatus = 'prompt';
    }
  }

  async refreshAudioDevices(): Promise<AudioDeviceInfo[]> {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      return [];
    }
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      this.availableDevices = devices
        .filter((d) => d.kind === 'audioinput' || d.kind === 'audiooutput')
        .map((d, index) => ({
          deviceId: d.deviceId,
          label: d.label || `${d.kind === 'audioinput' ? 'Microphone' : 'Speaker'} ${index + 1}`,
          kind: d.kind as 'audioinput' | 'audiooutput',
        }));
      return this.availableDevices;
    } catch (e) {
      console.warn('Could not enumerate audio devices:', e);
      return [];
    }
  }

  setState(state: VoiceState) {
    this.currentState = state;
    if (this.onStateChangeCallback) {
      this.onStateChangeCallback(state);
    }
  }

  getState(): VoiceState {
    return this.currentState;
  }

  onStateChange(cb: (state: VoiceState) => void) {
    this.onStateChangeCallback = cb;
  }

  onWakeWord(cb: (initialCommand?: string) => void) {
    this.onWakeWordCallback = cb;
  }

  onTranscript(cb: (transcript: string, isFinal: boolean) => void) {
    this.onTranscriptCallback = cb;
  }

  onCommandCaptured(cb: (command: string) => void) {
    this.onCommandCapturedCallback = cb;
  }

  onSpeakingChange(cb: (speaking: boolean, text: string | null) => void) {
    this.onSpeakingChangeCallback = cb;
  }

  private activeLanguage: string = 'en-IN';

  // Unlock AudioContext and SpeechSynthesis on user interaction (resolves mobile/browser autoplay restrictions)
  public unlockAudio() {
    try {
      if ('speechSynthesis' in window) {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        // Prime speech synthesis using a zero-volume dummy utterance to satisfy browser user-activation requirement
        const primed = new SpeechSynthesisUtterance(' ');
        primed.volume = 0.01;
        window.speechSynthesis.speak(primed);
      }
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended') {
          ctx.resume();
        }
      }
    } catch (e) {
      // ignore
    }
  }

  // Setup Web Speech recognition with robust wake-word extraction and dynamic language support
  public setLanguage(langCode: string) {
    if (langCode === 'hi' || langCode === 'hinglish') {
      this.activeLanguage = 'hi-IN';
    } else if (langCode === 'mr') {
      this.activeLanguage = 'mr-IN';
    } else {
      this.activeLanguage = 'en-IN';
    }
    if (this.recognition) {
      try {
        this.recognition.lang = this.activeLanguage;
      } catch (e) {}
    }
  }

  // Setup Web Speech recognition with robust wake-word extraction
  private initRecognition(): boolean {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      this.micPermissionStatus = 'unsupported';
      return false;
    }

    if (this.recognition) {
      this.recognition.lang = this.activeLanguage;
      return true;
    }

    try {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = this.activeLanguage;

      this.recognition.onstart = () => {
        this.isListening = true;
        this.setState(this.awaitingCommandAfterWake ? 'listening' : (this.wakeWordActive ? 'idle' : 'listening'));
      };

      this.recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const item = event.results[i][0];
          if (event.results[i].isFinal) {
            finalTranscript += item.transcript;
          } else {
            interimTranscript += item.transcript;
          }
        }

        const raw = (finalTranscript || interimTranscript).trim();
        const lower = raw.toLowerCase();

        // 1. Check if user explicitly spoke "Hey Clara" / "Ok Clara" wake phrase
        const wakeTriggers = ['hey clara', 'ok clara', 'हे क्लारा'];
        const matchedTrigger = wakeTriggers.find((t) => lower.includes(t));

        if (matchedTrigger) {
          // Extract the command after the trigger word if present
          const triggerIndex = lower.indexOf(matchedTrigger);
          const afterTrigger = raw.slice(triggerIndex + matchedTrigger.length).replace(/^[,\s.:?!]+/, '').trim();

          if (!this.awaitingCommandAfterWake) {
            soundEngine.playWakeChime();
            this.awaitingCommandAfterWake = true;
            this.setState('listening');

            if (this.onWakeWordCallback) {
              this.onWakeWordCallback(afterTrigger);
            }

            // Set a 12-second window to capture the follow-up command
            clearTimeout(this.wakeTimeoutTimer);
            this.wakeTimeoutTimer = setTimeout(() => {
              this.awaitingCommandAfterWake = false;
              if (this.wakeWordActive) {
                this.setState('idle');
              }
            }, 12000);
          }

          // If the user spoke the command in the same breath, dispatch directly to ClaraBrain!
          if (finalTranscript && afterTrigger.length > 2) {
            clearTimeout(this.wakeTimeoutTimer);
            this.awaitingCommandAfterWake = false;
            if (this.onCommandCapturedCallback) {
              this.onCommandCapturedCallback(afterTrigger);
            }
            return;
          }
        } else if (this.awaitingCommandAfterWake && finalTranscript && raw.length > 2) {
          // User spoke the follow-up command after wake-word was primed
          clearTimeout(this.wakeTimeoutTimer);
          this.awaitingCommandAfterWake = false;
          if (this.onCommandCapturedCallback) {
            this.onCommandCapturedCallback(raw);
          }
          return;
        }

        // Send transcript updates for live display
        if (this.onTranscriptCallback && raw) {
          this.onTranscriptCallback(raw, !!finalTranscript);
        }
      };

      this.recognition.onerror = (event: any) => {
        console.warn('[ClaraVoiceEngine] Speech recognition event:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          this.micPermissionStatus = 'denied';
        }
        if (!this.wakeWordActive) {
          this.setState('idle');
        }
      };

      this.recognition.onend = () => {
        this.isListening = false;
        // Keep wake-word background daemon alive if enabled
        if (this.wakeWordActive) {
          setTimeout(() => {
            try {
              if (this.wakeWordActive && !this.isListening) {
                this.recognition?.start();
              }
            } catch (e) {
              // Ignore restart collision
            }
          }, 350);
        } else {
          this.setState('idle');
        }
      };

      return true;
    } catch (e) {
      console.warn('[ClaraVoiceEngine] Recognition init exception:', e);
      return false;
    }
  }

  // Toggle continuous wake-word listening ("Hey Clara")
  toggleWakeWord(enable?: boolean): boolean {
    const target = enable !== undefined ? enable : !this.wakeWordActive;
    this.wakeWordActive = target;

    if (target) {
      const initialized = this.initRecognition();
      if (!initialized) return false;
      try {
        if (!this.isListening) {
          this.recognition.start();
        }
        return true;
      } catch (e) {
        console.warn('Wake word start exception:', e);
        return false;
      }
    } else {
      this.awaitingCommandAfterWake = false;
      clearTimeout(this.wakeTimeoutTimer);
      if (this.isListening) {
        try {
          this.recognition.stop();
        } catch (e) {
          // ignore
        }
      }
      return false;
    }
  }

  isWakeWordEnabled(): boolean {
    return this.wakeWordActive;
  }

  // Single-turn voice input
  startListening(): boolean {
    const initialized = this.initRecognition();
    if (!initialized) return false;

    soundEngine.playWakeChime();
    this.awaitingCommandAfterWake = true;
    this.setState('listening');

    try {
      if (!this.isListening) {
        this.recognition.start();
      }
      return true;
    } catch (e) {
      console.warn('Start listening error:', e);
      return false;
    }
  }

  stopListening() {
    this.awaitingCommandAfterWake = false;
    clearTimeout(this.wakeTimeoutTimer);
    this.setState('idle');
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (e) {
        // ignore
      }
    }
  }

  // Simulate Wake-Word trigger without tab navigation
  simulateWakeWord(simulatedPrompt?: string) {
    soundEngine.playWakeChime();
    this.awaitingCommandAfterWake = true;
    this.setState('listening');

    if (simulatedPrompt && simulatedPrompt.trim()) {
      // Direct pass-through to ClaraBrain
      if (this.onCommandCapturedCallback) {
        this.onCommandCapturedCallback(simulatedPrompt.trim());
      }
    } else {
      if (this.onWakeWordCallback) {
        this.onWakeWordCallback();
      }
    }
  }

  // Studio-grade speech playback via Gemini TTS with Web Speech fallback
  private speechQueue: string[] = [];
  private heartbeatInterval: any = null;
  private activeUtterances: Set<SpeechSynthesisUtterance> = new Set();
  private watchdogTimer: any = null;
  private currentSpeechLanguage: string = 'en-IN';

  // Split text into natural, complete sentences so speech flows smoothly without unnatural pauses
  private splitIntoSentences(text: string): string[] {
    // 1. Normalize list items and headings cleanly
    let normalized = text
      .replace(/^(\d+)\.\s+/gm, 'Point $1. ')
      .replace(/\n[-*•]\s+/g, '. ')
      .replace(/\n{2,}/g, '. ')
      .replace(/\n/g, ' ');

    // 2. Protect decimal numbers, URLs, and abbreviations from premature splits
    normalized = normalized
      .replace(/(\d+)\.(\d+)/g, '$1[DOT]$2')
      .replace(/\b(e\.g\.|i\.e\.|vs\.|dr\.|mr\.|ms\.|prof\.|etc\.|al\.)/gi, (m) => m.replace(/\./g, '[DOT]'));

    // 3. Split on natural punctuation boundaries (period, question mark, exclamation, Hindi purna viram)
    const rawSentences = normalized
      .split(/(?<=[.?!।])\s+/)
      .map((s) => s.replace(/\[DOT\]/g, '.').trim())
      .filter((s) => s.length > 0);

    const result: string[] = [];
    for (const sent of rawSentences) {
      if (sent.length <= 400) {
        result.push(sent);
      } else {
        // Only for exceptionally long passages, break at safe clause boundaries
        const clauses = sent.split(/(?<=[;:])\s+/);
        let current = '';
        for (const cl of clauses) {
          if ((current + ' ' + cl).length <= 400) {
            current = current ? current + ' ' + cl : cl;
          } else {
            if (current) result.push(current);
            current = cl;
          }
        }
        if (current) result.push(current);
      }
    }
    return result.length > 0 ? result : [text];
  }

  // Studio-grade speech playback with full sentence continuity and complete delivery
  async speak(text: string, voiceName = 'Kore', language?: string): Promise<void> {
    this.unlockAudio();
    this.stopSpeaking();

    if (language) {
      if (language === 'hi' || language === 'hinglish') this.currentSpeechLanguage = 'hi-IN';
      else if (language === 'mr') this.currentSpeechLanguage = 'mr-IN';
      else this.currentSpeechLanguage = 'en-IN';
    }

    // Clean markdown, code blocks, and internal reasoning markers before speaking
    let cleanText = text
      .replace(/\[THINKING_TRACE\][\s\S]*?\[REASONING\]/gi, '')
      .replace(/\[REASONING\][\s\S]*?\[OUTPUT\]/gi, '')
      .replace(/\[OUTPUT\]:?/gi, '')
      .replace(/\[ACTION:[\s\S]*?\]/gi, '')
      .replace(/```[\s\S]*?```/g, 'Code implementation provided in chat.')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/[#*_~>]/g, '')
      .replace(/https?:\/\/\S+/g, 'link')
      .trim();

    if (!cleanText) {
      this.setState('idle');
      return;
    }

    // Detect if text contains Devanagari script (Hindi/Marathi)
    const hasDevanagari = /[\u0900-\u097F]/.test(cleanText);
    if (hasDevanagari && !language) {
      this.currentSpeechLanguage = 'hi-IN';
    }

    this.currentlySpeakingText = text;
    this.setState('speaking');
    if (this.onSpeakingChangeCallback) {
      this.onSpeakingChangeCallback(true, text);
    }

    // Cross-Platform Background Media Session Handler
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: 'Clara ZI (Zeta Intelligent) Voice Delivery',
          artist: 'Clara Neural Brain',
          album: 'Continuous Vocal Synthesis',
        });
        navigator.mediaSession.playbackState = 'playing';
        navigator.mediaSession.setActionHandler('stop', () => this.stopSpeaking());
        navigator.mediaSession.setActionHandler('pause', () => this.stopSpeaking());
      } catch (e) {}
    }

    // Attempt 1: High-fidelity cloud TTS via /api/clara/tts (Gemini 3.8 Flash Lite TTS)
    const isSuitableForCloudTts = cleanText.length <= 750;
    if (isSuitableForCloudTts) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);

        const response = await fetch('/api/clara/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: cleanText,
            voiceName,
            style: this.currentSpeechLanguage.startsWith('hi') 
              ? 'Warm, natural Hindi-English conversational cadence' 
              : 'Warm, natural, clear and friendly tone'
          }),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (response.ok) {
          const data = await response.json();
          if (data.success && data.audioData) {
            const played = await this.playAudioUrl(data.audioData, text, false);
            if (played) return;
          }
        }
      } catch (cloudErr) {
        // Fall through to instant Web Speech Synthesis
      }
    }

    // Attempt 2: Instant resilient Web Speech Synthesis
    this.fallbackToWebSpeech(cleanText);
  }

  public async playAudioUrl(audioDataUrl: string, textForTracking: string, fallbackOnFail = true): Promise<boolean> {
    if (!audioDataUrl) return false;
    this.unlockAudio();
    this.stopSpeaking();

    this.currentlySpeakingText = textForTracking;
    this.setState('speaking');
    if (this.onSpeakingChangeCallback) {
      this.onSpeakingChangeCallback(true, textForTracking);
    }

    return new Promise((resolve) => {
      try {
        const audio = new Audio(audioDataUrl);
        this.activeAudio = audio;

        audio.onended = () => {
          this.stopSpeaking();
          resolve(true);
        };

        audio.onerror = (e) => {
          console.warn('[ClaraVoiceEngine] Audio playback error:', e);
          if (fallbackOnFail) {
            this.fallbackToWebSpeech(textForTracking);
          } else {
            this.stopSpeaking();
          }
          resolve(false);
        };

        audio.play().then(() => {
          resolve(true);
        }).catch((err) => {
          console.warn('[ClaraVoiceEngine] Autoplay blocked or failed:', err);
          if (fallbackOnFail) {
            this.fallbackToWebSpeech(textForTracking);
          } else {
            this.stopSpeaking();
          }
          resolve(false);
        });
      } catch {
        if (fallbackOnFail) {
          this.fallbackToWebSpeech(textForTracking);
        } else {
          this.stopSpeaking();
        }
        resolve(false);
      }
    });
  }

  private fallbackToWebSpeech(cleanText: string) {
    if (!('speechSynthesis' in window)) {
      this.stopSpeaking();
      return;
    }

    // Safe cancel of any pending utterance
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }

    const sentences = this.splitIntoSentences(cleanText);
    this.speechQueue = [...sentences];

    // Non-intrusive keep-alive: prevents Chrome/Edge from going to sleep without pausing active audio
    if (!this.heartbeatInterval) {
      this.heartbeatInterval = setInterval(() => {
        if (this.currentState === 'speaking' && 'speechSynthesis' in window) {
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }
        }
      }, 2500);
    }

    // Small delay (40ms) prevents Chromium from dropping utterances after cancel()
    setTimeout(() => {
      this.playNextQueuedSentence();
    }, 40);
  }

  private playNextQueuedSentence() {
    clearTimeout(this.watchdogTimer);

    if (this.speechQueue.length === 0) {
      this.stopSpeaking();
      return;
    }

    const nextSentence = this.speechQueue.shift();
    if (!nextSentence || !nextSentence.trim()) {
      this.playNextQueuedSentence();
      return;
    }

    if (!('speechSynthesis' in window)) {
      this.stopSpeaking();
      return;
    }

    try {
      // Ensure any paused synthesis state is resumed cleanly
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }

      const utterance = new SpeechSynthesisUtterance(nextSentence);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.lang = this.currentSpeechLanguage;

      // CRITICAL: Protect utterance from JavaScript garbage collection mid-speech
      this.activeUtterances.add(utterance);

      const voices = window.speechSynthesis.getVoices();
      let preferred: SpeechSynthesisVoice | undefined;

      if (this.currentSpeechLanguage === 'hi-IN') {
        preferred = voices.find(
          (v) =>
            v.lang.toLowerCase().includes('hi') ||
            v.name.toLowerCase().includes('hindi') ||
            v.name.toLowerCase().includes('lekha')
        );
      } else if (this.currentSpeechLanguage === 'mr-IN') {
        preferred = voices.find(
          (v) =>
            v.lang.toLowerCase().includes('mr') ||
            v.name.toLowerCase().includes('marathi') ||
            v.lang.toLowerCase().includes('hi')
        );
      }

      if (!preferred) {
        // Fallback to Indian English or natural voice
        preferred = voices.find(
          (v) =>
            v.lang.includes('en-IN') ||
            v.name.toLowerCase().includes('india') ||
            v.name.includes('Natural') ||
            v.name.includes('Google') ||
            v.lang.includes('en-US')
        );
      }

      if (preferred) {
        utterance.voice = preferred;
      }

      let hasEnded = false;
      const finishSentence = () => {
        if (hasEnded) return;
        hasEnded = true;
        clearTimeout(this.watchdogTimer);
        this.activeUtterances.delete(utterance);
        // Continue smoothly to next sentence without interruption
        this.playNextQueuedSentence();
      };

      utterance.onend = finishSentence;

      utterance.onerror = (e) => {
        // If canceled explicitly by stopSpeaking, ignore
        if (e.error === 'canceled' || e.error === 'interrupted') {
          this.activeUtterances.delete(utterance);
          return;
        }
        console.warn('[ClaraVoiceEngine] Sentence utterance warning:', e);
        finishSentence();
      };

      // Watchdog: Never cut off mid-speech! Only advance if audio playback has genuinely stalled (> 45s of silence)
      const checkAndAdvance = () => {
        if (hasEnded) return;
        if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
          window.speechSynthesis.resume();
          this.watchdogTimer = setTimeout(checkAndAdvance, 5000);
          return;
        }
        finishSentence();
      };

      const safeTimeoutMs = Math.max(15000, nextSentence.length * 250);
      this.watchdogTimer = setTimeout(checkAndAdvance, safeTimeoutMs);

      window.speechSynthesis.speak(utterance);
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch (e) {
      console.warn('Speech synthesis exception:', e);
      this.playNextQueuedSentence();
    }
  }

  stopSpeaking() {
    clearTimeout(this.watchdogTimer);
    this.speechQueue = [];
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    this.activeUtterances.clear();
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio = null;
      } catch (e) {
        // ignore
      }
    }
    if ('speechSynthesis' in window && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
      window.speechSynthesis.cancel();
    }
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      try {
        navigator.mediaSession.playbackState = 'none';
      } catch (e) {}
    }
    this.currentlySpeakingText = null;
    if (this.onSpeakingChangeCallback) {
      this.onSpeakingChangeCallback(false, null);
    }
    this.setState('idle');
  }
}

export const voiceEngine = new ClaraVoiceEngine();
