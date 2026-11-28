import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { ChatTimeline } from './components/ChatTimeline';
import { InputConsole, ImageAttachmentData } from './components/InputConsole';
import { BrainView } from './components/masters/BrainView';
import { VoiceView } from './components/masters/VoiceView';
import { ConnectView } from './components/masters/ConnectView';
import { DailyView } from './components/masters/DailyView';
import { FilesView } from './components/masters/FilesView';
import { StudioView } from './components/masters/StudioView';
import { CoderView } from './components/masters/CoderView';
import { SearchView } from './components/masters/SearchView';
import { UIView } from './components/masters/UIView';
import { GuardView } from './components/masters/GuardView';
import { TrainingView } from './components/masters/TrainingView';
import { VisionView } from './components/masters/VisionView';
import { PredictView } from './components/masters/PredictView';
import { EmpathyView } from './components/masters/EmpathyView';
import { OptimizeView } from './components/masters/OptimizeView';
import { GamingView } from './components/masters/GamingView';
import { AimlTechnicalView } from './components/masters/AimlTechnicalView';
import { ClaraOSLinkView } from './components/masters/ClaraOSLinkView';
import { ClaraStreamView } from './components/masters/ClaraStreamView';
import { ClaraGraphView } from './components/masters/ClaraGraphView';
import { ClaraAetherStudio } from './components/masters/ClaraAetherStudio';
import { ClaraHoloDeckStudio } from './components/masters/ClaraHoloDeckStudio';
import { voiceEngine, VoiceState } from './services/voiceService';
import { soundEngine } from './services/soundEffects';
import { claraApi, NeuralExecutionError } from './services/claraApi';
import { connectionManager } from './services/connectionManager';
import { Bell, Check, X } from 'lucide-react';
import { ChatMessage, DocumentAttachmentData, MasterTab, PersonaType, LanguageCode, AudioVoiceNoteData, SmartReminderItem, UserProfile } from './types/clara';
import { UserLoginModal } from './components/UserLoginModal';

function getTimeBasedGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Hello Good Morning';
  if (hour >= 12 && hour < 17) return 'Hello Good Afternoon';
  if (hour >= 17 && hour < 21) return 'Hello Good Evening';
  return 'Hello Good Night';
}

function createInitialClaraMessage(userName: string = 'Zain'): ChatMessage {
  const name = (userName && userName.trim()) || 'Zain';
  const greeting = getTimeBasedGreeting();
  const timeStamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dayLabel = new Date().toLocaleDateString([], { weekday: 'long' });
  return {
    id: `init-fresh-session-${name.toLowerCase()}`,
    sender: 'clara',
    text: `${greeting}, ${name}! What can I help you today?`,
    timestamp: timeStamp,
    thinkingTrace: `Read ${dayLabel} clock (${timeStamp}) & synced ${name}'s 3.0 Memory Vault profile`,
    reasoning: `Delivered time-aware plain-text greeting for ${name} while retaining all 49 functions and tools.`,
    moduleOrigin: 'ClaraBrain',
  };
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    try {
      const stored = localStorage.getItem('clara_logged_in_user');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return {
      name: 'Zain',
      role: 'Sovereign Researcher & Developer',
      avatarColor: 'from-cyan-500 to-indigo-600',
      loginTimestamp: new Date().toISOString(),
      motto: 'Advancing Frontier Physics & Autonomous Systems',
    };
  });

  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<MasterTab>('chat');
  const [persona, setPersona] = useState<PersonaType>('mentor');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [isWakeWordEnabled, setIsWakeWordEnabled] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [permissionStatus, setPermissionStatus] = useState<string>('unknown');
  const [transcript, setTranscript] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [thinkingActivity, setThinkingActivity] = useState('');
  const [lastVoiceResponse, setLastVoiceResponse] = useState<{ output: string; thinking?: string; reasoning?: string } | null>(null);

  // Mandate Superpowers State
  const [predictMode, setPredictMode] = useState(false);
  const [empathyMode, setEmpathyMode] = useState(false);
  const [optimizeMode, setOptimizeMode] = useState(false);
  const [liveMode, setLiveMode] = useState(true);
  const [zacoBoostMode, setZacoBoostMode] = useState(true);
  const [draftPromptRequest, setDraftPromptRequest] = useState<{ id: number; text: string; label?: string } | null>(null);
  const [remindersList, setRemindersList] = useState<SmartReminderItem[]>([]);
  const [dueReminderAlert, setDueReminderAlert] = useState<SmartReminderItem | null>(null);
  const triggeredRemindersRef = useRef<Record<string, number>>({});

  // Dual Free AI Models Engine: Gemini Free API & OpenAI ChatGPT Free API Gateway
  const [reasoningEngine, setReasoningEngine] = useState<'duo' | 'hybrid' | 'gemini' | 'chatgpt'>('duo');

  // Continuous Learning & Memory Retention Vault
  // Persistently learns from user conversations, preferences, and style in the background
  const [learnedMemoryVault, setLearnedMemoryVault] = useState<Record<string, any>>(() => {
    try {
      const stored = localStorage.getItem('clara_continuous_learning_vault');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return {
      user: 'Zain',
      primaryLanguage: 'hinglish',
      interactionStyle: 'direct, smart, and natural',
      learnedTopics: ['AI architecture', 'multimodal vision', 'gaming', 'high-efficiency optimization'],
      lastActiveSession: new Date().toISOString(),
    };
  });

  // Unique session tracker for background archiving
  const currentSessionIdRef = useRef<string>(`session-${Date.now()}`);

  // Session Initialization & Greeting Protocol:
  // Every newly initiated interface load, browser refresh, or fresh link click starts as a clean session start.
  // Never dump past conversation transcripts on active UI screen upon startup.
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createInitialClaraMessage(currentUser.name)]);

  // Background Session Archiving & Continuous Learning Loop:
  // Saves conversation turns in background archive without forcing old transcripts onto fresh startup screen
  useEffect(() => {
    if (messages.length > 1) {
      try {
        const existingArchive = localStorage.getItem('clara_archived_sessions');
        let archiveList: any[] = existingArchive ? JSON.parse(existingArchive) : [];
        const sessionRecord = {
          id: currentSessionIdRef.current,
          timestamp: new Date().toISOString(),
          displayTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          turnCount: messages.length,
          lastSnippet: messages[messages.length - 1]?.text?.slice(0, 80),
          messages: messages.slice(-50),
        };

        const existingIdx = archiveList.findIndex((item) => item.id === currentSessionIdRef.current);
        if (existingIdx >= 0) {
          archiveList[existingIdx] = sessionRecord;
        } else {
          archiveList.unshift(sessionRecord);
        }
        localStorage.setItem('clara_archived_sessions', JSON.stringify(archiveList.slice(0, 20)));

        // Continuously train background profile on user's ongoing inputs and preferences
        const userPrompts = messages.filter((m) => m.sender === 'user').map((m) => m.text);
        if (userPrompts.length > 0) {
          const updatedVault = {
            ...learnedMemoryVault,
            lastActiveSession: new Date().toISOString(),
            totalUserPromptsLearned: (learnedMemoryVault.totalUserPromptsLearned || 0) + 1,
            recentTopics: Array.from(new Set([...(learnedMemoryVault.recentTopics || []), ...userPrompts.slice(-3)])).slice(-10),
          };
          setLearnedMemoryVault(updatedVault);
          localStorage.setItem('clara_continuous_learning_vault', JSON.stringify(updatedVault));
        }
      } catch (e) {
        console.warn('Could not archive session memory in background', e);
      }
    }
  }, [messages]);

  const [speakingText, setSpeakingText] = useState<string | null>(null);

  // Hook up voice engine listeners
  useEffect(() => {
    voiceEngine.onStateChange((state) => {
      setVoiceState(state);
    });

    voiceEngine.onSpeakingChange((speaking, text) => {
      setSpeakingText(speaking ? text : null);
    });

    voiceEngine.onTranscript((text) => {
      setTranscript(text);
    });

    // Spoken command captured via wake-word or voice orb:
    voiceEngine.onCommandCaptured((command: string) => {
      setTranscript(command);
      handleSendMessage(command);
    });

    // When "Hey Clara" wake-word is detected:
    voiceEngine.onWakeWord((initialCommand) => {
      soundEngine.playWakeChime();
      if (initialCommand && initialCommand.trim().length > 2) {
        handleSendMessage(initialCommand.trim());
      } else {
        setTranscript('Clara is listening... Speak your command.');
      }
    });

    voiceEngine.setLanguage(language);

    voiceEngine.checkPermission().then(() => {
      setPermissionStatus(voiceEngine.micPermissionStatus);
    });

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const textarea = document.querySelector('textarea');
        textarea?.focus();
      }
      if (e.key === 'Escape') {
        voiceEngine.stopSpeaking();
        voiceEngine.stopListening();
        setLastVoiceResponse(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [persona, language, messages]);

  // Function #56: Background Smart Reminder Loader & 10-Second Due Alert Checker
  const refreshReminders = async () => {
    try {
      const res = await claraApi.listReminders(currentUser.name);
      if (Array.isArray(res.reminders)) {
        setRemindersList(res.reminders);
      }
    } catch {
      // background sync non-fatal
    }
  };

  useEffect(() => {
    refreshReminders();
    const syncTimer = setInterval(refreshReminders, 20000);
    return () => clearInterval(syncTimer);
  }, [currentUser.name]);

  useEffect(() => {
    const checkDueReminders = () => {
      const now = Date.now();
      for (const r of remindersList) {
        if (!r.enabled || r.completed) continue;
        const dueMs = new Date(r.dueAt).getTime();
        if (isNaN(dueMs) || dueMs > now) continue;
        const lastFired = triggeredRemindersRef.current[r.id] || 0;
        if (now - lastFired < 60000) continue;

        triggeredRemindersRef.current[r.id] = now;
        if (r.soundEnabled !== false) {
          soundEngine.playAlarmChime();
        }
        setDueReminderAlert(r);

        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          try {
            new Notification('Clara ZI Smart Reminder', { body: r.title });
          } catch {
            // ignore notification error in sandboxed iframes
          }
        }
        break;
      }
    };
    checkDueReminders();
    const checkTimer = setInterval(checkDueReminders, 10000);
    return () => clearInterval(checkTimer);
  }, [remindersList]);

  const handleToggleWakeWord = () => {
    const nextState = !isWakeWordEnabled;
    const success = voiceEngine.toggleWakeWord(nextState);
    if (nextState && !success) {
      setIsWakeWordEnabled(false);
      setPermissionStatus(voiceEngine.micPermissionStatus);
    } else {
      setIsWakeWordEnabled(nextState);
      if (nextState) {
        soundEngine.playWakeChime();
      }
    }
  };

  const stageStarterDraft = (text: string, label?: string) => {
    setDraftPromptRequest({
      id: Date.now(),
      text,
      label,
    });
  };

  const handleSimulateWakeWord = (simulatedPrompt?: string) => {
    if (simulatedPrompt && simulatedPrompt.trim()) {
      handleSendMessage(simulatedPrompt.trim());
    } else {
      voiceEngine.simulateWakeWord();
    }
  };

  const handleToggleVoice = () => {
    if (voiceState === 'listening') {
      voiceEngine.stopListening();
    } else {
      const started = voiceEngine.startListening();
      if (!started) {
        setPermissionStatus(voiceEngine.micPermissionStatus);
      }
    }
  };

  const handleSpeak = (text: string) => {
    voiceEngine.unlockAudio();
    if (voiceEngine.currentlySpeakingText === text && voiceState === 'speaking') {
      voiceEngine.stopSpeaking();
    } else {
      voiceEngine.speak(text, 'Kore', language);
    }
  };

  const handleClearHistory = () => {
    currentSessionIdRef.current = `session-${Date.now()}`;
    setMessages([createInitialClaraMessage(currentUser.name)]);
  };

  const handleLogin = (
    name: string,
    role?: string,
    photoData?: {
      photo?: string;
      photoName?: string;
      photoMimeType?: string;
      sendWithPhoto?: boolean;
    }
  ) => {
    const cleanName = name.trim() || 'Zain';
    const nextPhoto = photoData !== undefined ? photoData.photo : currentUser.photo;
    const nextPhotoName = photoData !== undefined ? photoData.photoName : currentUser.photoName;
    const nextPhotoMime = photoData !== undefined ? photoData.photoMimeType : currentUser.photoMimeType;
    const nextSendWithPhoto =
      photoData !== undefined
        ? Boolean(photoData.photo) && (photoData.sendWithPhoto !== false)
        : currentUser.sendWithPhoto;

    const updatedProfile: UserProfile = {
      name: cleanName,
      photo: nextPhoto,
      photoName: nextPhotoName,
      photoMimeType: nextPhotoMime,
      sendWithPhoto: nextSendWithPhoto,
      role: role || (cleanName.toLowerCase() === 'zain' ? 'Lead Space Scientist & Creator' : 'Research Scientist & Developer'),
      avatarColor: cleanName.toLowerCase() === 'arhaan' ? 'from-purple-500 to-pink-500' : 'from-cyan-500 to-indigo-600',
      loginTimestamp: new Date().toISOString(),
      motto: 'Dedicated Partner: "I made for you."',
    };
    setCurrentUser(updatedProfile);
    try {
      localStorage.setItem('clara_logged_in_user', JSON.stringify(updatedProfile));
    } catch (e) {}

    const greeting = getTimeBasedGreeting();
    const switchClock = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const welcomeMsg: ChatMessage = {
      id: `welcome-${Date.now()}`,
      sender: 'clara',
      text: `${greeting}, ${cleanName}! What can I help you today?`,
      timestamp: switchClock,
      thinkingTrace: `Switched active vault to ${cleanName}${nextPhoto ? ' with photo badge' : ''} at ${switchClock}`,
      reasoning: `Dynamic user authentication successful. SNR primary engine & all 49 functions intact with zero deletions.`,
      moduleOrigin: 'ClaraCore · Identity Switcher',
    };
    setMessages((prev) => [...prev, welcomeMsg]);
    soundEngine.playWakeChime();
  };

  const handleToggleSendWithPhoto = () => {
    const nextProfile: UserProfile = {
      ...currentUser,
      sendWithPhoto: currentUser.sendWithPhoto === false,
    };
    setCurrentUser(nextProfile);
    try {
      localStorage.setItem('clara_logged_in_user', JSON.stringify(nextProfile));
    } catch (e) {}
  };

  const handleRestoreSession = (archiveMessages: ChatMessage[]) => {
    if (Array.isArray(archiveMessages) && archiveMessages.length > 0) {
      setMessages(archiveMessages);
    }
  };

  const activeAbortControllerRef = useRef<AbortController | null>(null);
  const thinkingTimerRef = useRef<any>(null);

  const handleCancelGenerating = () => {
    if (thinkingTimerRef.current) {
      clearInterval(thinkingTimerRef.current);
      thinkingTimerRef.current = null;
    }
    if (activeAbortControllerRef.current) {
      activeAbortControllerRef.current.abort();
      activeAbortControllerRef.current = null;
    }
    setIsGenerating(false);
    setThinkingActivity('');
    setVoiceState('idle');
  };

  const recentLiveStatusesRef = useRef<string[]>([]);

  const pickFreshStatusLine = (candidates: string[]): string => {
    const recent = recentLiveStatusesRef.current;
    const chosen = candidates.find((c) => !recent.includes(c.toLowerCase())) || candidates[0];
    recent.push(chosen.toLowerCase());
    if (recent.length > 28) recent.shift();
    return chosen;
  };

  const extractFocusTopic = (raw: string): string => {
    const stop = new Set([
      'the', 'a', 'an', 'is', 'are', 'was', 'were', 'what', 'why', 'how', 'when',
      'where', 'who', 'can', 'could', 'would', 'should', 'please', 'tell', 'explain',
      'give', 'make', 'create', 'write', 'about', 'for', 'with', 'from', 'and', 'or',
      'in', 'on', 'at', 'to', 'of', 'my', 'your', 'me', 'you', 'they', 'them', 'their',
      'clara', 'just', 'short', 'briefly', 'cleanly',
    ]);
    const words = (raw || '')
      .replace(/[^\p{L}\p{N}\s+\-*/.=]/gu, ' ')
      .split(/\s+/)
      .map((w) => w.trim())
      .filter((w) => w.length > 1 && !stop.has(w.toLowerCase()));
    if (words.length === 0) return 'your prompt';
    const joined = words.slice(0, 4).join(' ');
    return joined.length > 32 ? `${joined.slice(0, 29).replace(/\s+\S*$/, '')}...` : joined;
  };

  const buildThinkingStages = (prompt: string, images: ImageAttachmentData[], hasAudio: boolean): string[] => {
    const p = prompt.toLowerCase();
    const topic = extractFocusTopic(prompt);
    const hasExtraUpload = images.some((img) => !currentUser?.photo || img.base64 !== currentUser.photo);

    if (/\bpdf\b/i.test(p)) {
      return [
        pickFreshStatusLine([
          `Scoping PDF sections strictly for "${topic}"...`,
          `Planning color-coded PDF structure around "${topic}"...`,
        ]),
        pickFreshStatusLine([
          `Styling visuals, typography & color accents for "${topic}" PDF...`,
          `Embedding tailored illustrations & layout spacing for "${topic}"...`,
        ]),
        pickFreshStatusLine([
          `Compiling downloadable "${topic}" PDF & checking clean page breaks...`,
          `Verifying final "${topic}" PDF download package...`,
        ]),
      ];
    }
    if (
      /\b(generate|create|make|draw|paint|render|produce|show me)\b.*\b(image|picture|photo|photograph|artwork|illustration|wallpaper|portrait)\b/i.test(p) ||
      /\b(photo|pic|picture|image|tasveer|tasvir|chitra|wallpaper|portrait)\b.*\b(banao|bana\s*do|banado|bnao|dikhao|generate|create)\b/i.test(p)
    ) {
      return [
        pickFreshStatusLine([
          `Pre-Generation Status: Locking exact literal details & placement for "${topic}"...`,
          `Pre-Generation Status: Preserving every subject & text position for "${topic}"...`,
        ]),
        pickFreshStatusLine([
          `Lighting & Rendering Stage: Calibrating scene illumination & sharp clarity for "${topic}"...`,
          `Lighting & Rendering Stage: Balancing exposure, focus & typography for "${topic}"...`,
        ]),
        pickFreshStatusLine([
          `Calling generate_image_with_api with literal prompt for "${topic}"...`,
          `Rendering crystal-clear "${topic}" via generate_image_with_api...`,
        ]),
      ];
    }
    if (hasExtraUpload) {
      return [
        pickFreshStatusLine([
          `Inspecting uploaded photo${images.length > 1 ? 's' : ''} for details about "${topic}"...`,
          `Extracting visual cues across uploaded image${images.length > 1 ? 's' : ''} for "${topic}"...`,
        ]),
        pickFreshStatusLine([
          `Cross-checking photo evidence against "${topic}" via SNR Alpha + Beta...`,
          `Synthesizing visual findings on "${topic}" into clean bullet points...`,
        ]),
      ];
    }
    if (hasAudio) {
      return [
        pickFreshStatusLine([
          `Transcribing spoken voice note & isolating "${topic}"...`,
          `Decoding speech cadence & extracting "${topic}" intent...`,
        ]),
        pickFreshStatusLine([
          `Cross-checking "${topic}" through Stream Alpha logic & Beta insight...`,
          `Composing concise response to your voice query on "${topic}"...`,
        ]),
      ];
    }
    if (/\b(latest|news|today|current|weather|price|search|live)\b/i.test(p)) {
      return [
        pickFreshStatusLine([
          `Querying live web sources for fresh facts on "${topic}"...`,
          `Pulling real-time updates & citations for "${topic}"...`,
        ]),
        pickFreshStatusLine([
          `Cross-checking live "${topic}" sources against Stream Alpha logic...`,
          `Verifying source timestamps and distilling "${topic}" highlights...`,
        ]),
      ];
    }
    if (/\b(physics|gravity|rocket|orbit|delta|z-wave|equation|calculus|math|proof|solve|energy|code|debug|python|typescript)\b/i.test(p)) {
      return [
        pickFreshStatusLine([
          `Breaking "${topic}" down from first principles & checking constraints...`,
          `Running Stream Alpha math & boundary audit on "${topic}"...`,
        ]),
        pickFreshStatusLine([
          `Stress-testing edge cases for "${topic}" across Stream Beta ideas...`,
          `Verifying "${topic}" derivation & formatting clean bullet points...`,
        ]),
      ];
    }
    if (images.length > 0 && currentUser?.photo) {
      return [
        pickFreshStatusLine([
          `Connecting ${currentUser.name}'s context & dissecting "${topic}" via SNR...`,
          `Weighing hard facts (Alpha) and fresh angles (Beta) on "${topic}"...`,
        ]),
        pickFreshStatusLine([
          `Cross-verifying strongest points on "${topic}" for ${currentUser.name}...`,
          `Distilling clean bold headings & takeaways for "${topic}"...`,
        ]),
      ];
    }
    return [
      pickFreshStatusLine([
        `Deconstructing "${topic}" through Stream Alpha logic & Beta patterns...`,
        `Breaking "${topic}" into core building blocks via SNR Double-Helix...`,
        `Scanning hard facts and smart connections around "${topic}"...`,
      ]),
      pickFreshStatusLine([
        `Cross-checking Beta ideas against Alpha accuracy on "${topic}"...`,
        `Auditing edge cases for "${topic}" & shaping clean bullet structure...`,
        `Fusing highest-signal points on "${topic}" into plain text...`,
      ]),
    ];
  };

  const wantsVoiceNoteReply = (promptOrTranscript: string, hasUserVoiceNote: boolean): boolean => {
    if (hasUserVoiceNote) return true;
    const text = (promptOrTranscript || '').toLowerCase();
    return /\b(voice\s*note|voice\s*message|audio\s*note|answer\s*(?:of|to)?\s*(?:this\s*)?(?:question\s*)?in\s*(?:a\s*)?voice|reply\s*(?:in|with|as)\s*(?:a\s*)?voice|give\s*(?:the\s*)?(?:answer|reply)\s*(?:in|as)\s*(?:a\s*)?voice|speak\s*(?:your\s*)?answer|bol\s*ke\s*batao|voice\s*(?:mein|me)\s*(?:batao|jawab|answer))\b/i.test(text);
  };

  const handleGenerateVoiceNote = async (msgId: string, textToSpeak: string) => {
    if (!textToSpeak || !textToSpeak.trim()) return;
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, isVoiceNoteGenerating: true } : m))
    );
    let spokenText = textToSpeak;
    try {
      const ttsRes = await claraApi.generateSpeech(textToSpeak, 'Kore');
      if (ttsRes?.spokenScript) spokenText = ttsRes.spokenScript;
      if (ttsRes?.success && ttsRes.audioData) {
        const estimatedDur =
          ttsRes.durationSeconds || Math.max(2, Math.round(spokenText.split(/\s+/).filter(Boolean).length / 2.4));
        const claraVoiceNote: AudioVoiceNoteData = {
          base64: ttsRes.audioData,
          mimeType: ttsRes.mimeType || 'audio/wav',
          durationSeconds: estimatedDur,
          transcription: spokenText,
          modelUsed: ttsRes.modelUsed || 'gemini-3.8-flash-lite-tts',
        };
        setMessages((prev) =>
          prev.map((m) =>
            m.id === msgId
              ? { ...m, voiceNote: claraVoiceNote, isVoiceNoteGenerating: false }
              : m
          )
        );
        voiceEngine.playAudioUrl(ttsRes.audioData, spokenText, true);
        return;
      }
    } catch {
      // Attach speech-synthesis VoiceNoteBubble below
    }
    const cleanScript = spokenText
      .replace(/```[\s\S]*?```/g, 'See the code snippet above.')
      .replace(/[#*_~>`]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 750);
    const fallbackDuration = Math.max(2, Math.round(cleanScript.split(/\s+/).filter(Boolean).length / 2.4));
    const synthVoiceNote: AudioVoiceNoteData = {
      base64: '',
      mimeType: 'audio/speech-synthesis',
      durationSeconds: fallbackDuration,
      transcription: cleanScript,
      modelUsed: 'browser-speech-synthesis',
    };
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId
          ? { ...m, voiceNote: synthVoiceNote, isVoiceNoteGenerating: false }
          : m
      )
    );
    voiceEngine.speak(cleanScript || textToSpeak, 'Kore', language);
  };

  // Primary user input handler: streams live tokens via SSE (supports up to 5 photos, documents, Voice Notes & Imagen 3)
  const handleSendMessage = async (
    userPrompt: string, 
    imageAttachment?: ImageAttachmentData,
    imageAttachments?: ImageAttachmentData[],
    voiceNote?: AudioVoiceNoteData,
    documentAttachment?: DocumentAttachmentData
  ) => {
    voiceEngine.unlockAudio();
    const allImages: ImageAttachmentData[] = [];
    if (Array.isArray(imageAttachments) && imageAttachments.length > 0) {
      allImages.push(...imageAttachments.slice(0, 5));
    } else if (imageAttachment) {
      allImages.push(imageAttachment);
    }

    // Automatically attach the user's saved profile photo so their question is sent with their photo
    if (currentUser?.photo && currentUser.sendWithPhoto !== false && allImages.length < 5) {
      const alreadyIncluded = allImages.some((img) => img.base64 === currentUser.photo);
      if (!alreadyIncluded) {
        allImages.unshift({
          base64: currentUser.photo,
          mimeType: currentUser.photoMimeType || 'image/jpeg',
          fileName: currentUser.photoName || `${currentUser.name.toLowerCase()}-profile-photo.jpg`,
          previewUrl: currentUser.photo,
        });
      }
    }

    if (!userPrompt.trim() && allImages.length === 0 && !voiceNote && !documentAttachment) return;

    // Automatic Command Switches for Language, Persona, Modes, Engine, Name & Modules
    const lowerPrompt = userPrompt.toLowerCase().trim();
    let effectiveLanguage = language;
    let effectivePersona = persona;
    let effectiveEngine = reasoningEngine;
    const appliedAutoSwitches: string[] = [];

    if (/\b(switch\s+to\s+hindi|speak\s+(?:in\s+)?hindi|reply\s+in\s+hindi|hindi\s+mode|hindi\s+me(?:in)?\s+bolo)\b/i.test(lowerPrompt)) {
      effectiveLanguage = 'hi';
      setLanguage('hi');
      voiceEngine.setLanguage('hi');
      appliedAutoSwitches.push('Language → हिंदी');
    } else if (/\b(switch\s+to\s+marathi|speak\s+(?:in\s+)?marathi|reply\s+in\s+marathi|marathi\s+mode|marathi\s+madhe)\b/i.test(lowerPrompt)) {
      effectiveLanguage = 'mr';
      setLanguage('mr');
      voiceEngine.setLanguage('mr');
      appliedAutoSwitches.push('Language → मराठी');
    } else if (/\b(switch\s+to\s+hinglish|speak\s+(?:in\s+)?hinglish|hinglish\s+mode|hinglish\s+me)\b/i.test(lowerPrompt)) {
      effectiveLanguage = 'hinglish';
      setLanguage('hinglish');
      voiceEngine.setLanguage('hinglish');
      appliedAutoSwitches.push('Language → Hinglish');
    } else if (/\b(switch\s+to\s+english|speak\s+(?:in\s+)?english|reply\s+in\s+english|english\s+mode)\b/i.test(lowerPrompt)) {
      effectiveLanguage = 'en';
      setLanguage('en');
      voiceEngine.setLanguage('en');
      appliedAutoSwitches.push('Language → English');
    }

    if (/\b(mentor\s+mode|switch\s+(?:persona\s+)?to\s+mentor|be\s+a\s+mentor)\b/i.test(lowerPrompt)) {
      effectivePersona = 'mentor';
      setPersona('mentor');
      appliedAutoSwitches.push('Persona → Mentor');
    } else if (/\b(scientist\s+mode|switch\s+(?:persona\s+)?to\s+scientist|be\s+a\s+scientist)\b/i.test(lowerPrompt)) {
      effectivePersona = 'scientist';
      setPersona('scientist');
      appliedAutoSwitches.push('Persona → Scientist');
    } else if (/\b(companion\s+mode|switch\s+(?:persona\s+)?to\s+companion|be\s+a\s+companion)\b/i.test(lowerPrompt)) {
      effectivePersona = 'companion';
      setPersona('companion');
      appliedAutoSwitches.push('Persona → Companion');
    } else if (/\b(executive\s+mode|switch\s+(?:persona\s+)?to\s+executive|be\s+an?\s+executive)\b/i.test(lowerPrompt)) {
      effectivePersona = 'executive';
      setPersona('executive');
      appliedAutoSwitches.push('Persona → Executive');
    }

    if (/\b(wake\s*word\s+on|enable\s+wake\s*word|turn\s+on\s+wake\s*word)\b/i.test(lowerPrompt)) {
      if (!isWakeWordEnabled) handleToggleWakeWord();
      appliedAutoSwitches.push('Wake-Word → ON');
    } else if (/\b(wake\s*word\s+off|disable\s+wake\s*word|turn\s+off\s+wake\s*word)\b/i.test(lowerPrompt)) {
      if (isWakeWordEnabled) handleToggleWakeWord();
      appliedAutoSwitches.push('Wake-Word → OFF');
    }

    if (/\b(predict\s+on|enable\s+predict)\b/i.test(lowerPrompt)) { setPredictMode(true); appliedAutoSwitches.push('Predict → ON'); }
    if (/\b(predict\s+off|disable\s+predict)\b/i.test(lowerPrompt)) { setPredictMode(false); appliedAutoSwitches.push('Predict → OFF'); }
    if (/\b(empathy\s+on|enable\s+empathy)\b/i.test(lowerPrompt)) { setEmpathyMode(true); appliedAutoSwitches.push('Empathy → ON'); }
    if (/\b(empathy\s+off|disable\s+empathy)\b/i.test(lowerPrompt)) { setEmpathyMode(false); appliedAutoSwitches.push('Empathy → OFF'); }
    if (/\b(optimize\s+on|enable\s+optimize)\b/i.test(lowerPrompt)) { setOptimizeMode(true); appliedAutoSwitches.push('Optimize → ON'); }
    if (/\b(optimize\s+off|disable\s+optimize)\b/i.test(lowerPrompt)) { setOptimizeMode(false); appliedAutoSwitches.push('Optimize → OFF'); }
    if (/\b(zaco\s*boost\s+on|enable\s+zaco)\b/i.test(lowerPrompt)) { setZacoBoostMode(true); appliedAutoSwitches.push('Zaco Boost → ON'); }
    if (/\b(zaco\s*boost\s+off|disable\s+zaco)\b/i.test(lowerPrompt)) { setZacoBoostMode(false); appliedAutoSwitches.push('Zaco Boost → OFF'); }

    if (/\b(use\s+duo\s*api|duo\s+mode)\b/i.test(lowerPrompt)) { effectiveEngine = 'duo'; setReasoningEngine('duo'); appliedAutoSwitches.push('Engine → Duo API'); }
    else if (/\b(use\s+gemini|gemini\s+only)\b/i.test(lowerPrompt)) { effectiveEngine = 'gemini'; setReasoningEngine('gemini'); appliedAutoSwitches.push('Engine → Gemini'); }
    else if (/\b(use\s+chatgpt|chatgpt\s+only|openai\s+only)\b/i.test(lowerPrompt)) { effectiveEngine = 'chatgpt'; setReasoningEngine('chatgpt'); appliedAutoSwitches.push('Engine → ChatGPT'); }

    // Decouple API call lifecycle: cancel previous in-flight request smoothly if user issues a new prompt
    if (activeAbortControllerRef.current) {
      activeAbortControllerRef.current.abort();
      activeAbortControllerRef.current = null;
    }

    const abortController = new AbortController();
    activeAbortControllerRef.current = abortController;

    // Check voice/command tab navigation intents
    let switchedTab: MasterTab | null = null;
    if (lowerPrompt.includes('open connect') || lowerPrompt.includes('go to connect') || lowerPrompt.includes('open 3. connect') || lowerPrompt.includes('open whatsapp') || lowerPrompt.includes('open gmail') || lowerPrompt.includes('open calendar')) {
      switchedTab = 'connect';
    } else if (lowerPrompt.includes('open memory vault') || lowerPrompt.includes('open 3.0 memory vault') || lowerPrompt.includes('go to memory vault') || lowerPrompt.includes('open graph') || lowerPrompt.includes('go to graph') || lowerPrompt.includes('open claragraph') || lowerPrompt.includes('open mind map') || lowerPrompt.includes('open 3d map') || lowerPrompt.includes('open knowledge map') || lowerPrompt.includes('neural map')) {
      switchedTab = 'graph';
    } else if (lowerPrompt === 'open chat' || lowerPrompt === 'back to chat' || lowerPrompt === 'go to chat') {
      switchedTab = 'chat';
    } else if (lowerPrompt.includes('open studio') || lowerPrompt.includes('go to studio')) {
      switchedTab = 'studio';
    } else if (lowerPrompt.includes('open coder') || lowerPrompt.includes('go to coder') || lowerPrompt.includes('open coding')) {
      switchedTab = 'coder';
    } else if (lowerPrompt.includes('open daily') || lowerPrompt.includes('go to daily')) {
      switchedTab = 'daily';
    } else if (lowerPrompt.includes('open files') || lowerPrompt.includes('go to files')) {
      switchedTab = 'files';
    } else if (lowerPrompt.includes('open search') || lowerPrompt.includes('go to search')) {
      switchedTab = 'search';
    } else if (lowerPrompt.includes('open training') || lowerPrompt.includes('go to training') || lowerPrompt.includes('open cloud training')) {
      switchedTab = 'training';
    } else if (lowerPrompt.includes('open aether') || lowerPrompt.includes('go to aether')) {
      switchedTab = 'aether';
    } else if (lowerPrompt.includes('open holodeck') || lowerPrompt.includes('go to holodeck')) {
      switchedTab = 'holodeck';
    } else if (lowerPrompt.includes('open brain') || lowerPrompt.includes('go to brain')) {
      switchedTab = 'brain';
    } else if (lowerPrompt.includes('open vision') || lowerPrompt.includes('go to vision')) {
      switchedTab = 'vision';
    } else if (lowerPrompt.includes('open predict') || lowerPrompt.includes('go to predict')) {
      switchedTab = 'predict';
    } else if (lowerPrompt.includes('open empathy') || lowerPrompt.includes('go to empathy')) {
      switchedTab = 'empathy';
    } else if (lowerPrompt.includes('open optimize') || lowerPrompt.includes('go to optimize')) {
      switchedTab = 'optimize';
    } else if (lowerPrompt.includes('open gaming') || lowerPrompt.includes('go to gaming') || lowerPrompt.includes('gaming function') || lowerPrompt.includes('open game') || lowerPrompt.includes('play game') || lowerPrompt.includes('stalwart') || lowerPrompt.includes('valkyrie') || lowerPrompt.includes('pole game') || lowerPrompt.includes('pole gaming')) {
      switchedTab = 'gaming';
    } else if (lowerPrompt.includes('open aiml') || lowerPrompt.includes('go to aiml') || lowerPrompt.includes('open technical') || lowerPrompt.includes('open ml') || lowerPrompt.includes('open pytorch') || lowerPrompt.includes('open lora') || lowerPrompt.includes('open vram') || lowerPrompt.includes('open dl')) {
      switchedTab = 'aiml';
    } else if (lowerPrompt.includes('open oslink') || lowerPrompt.includes('go to oslink') || lowerPrompt.includes('open os-link') || lowerPrompt.includes('open os link') || lowerPrompt.includes('open device bridge') || lowerPrompt.includes('open system bridge') || lowerPrompt.includes('open terminal')) {
      switchedTab = 'oslink';
    } else if (lowerPrompt.includes('open stream') || lowerPrompt.includes('go to stream') || lowerPrompt.includes('open clarastream') || lowerPrompt.includes('open voice stream') || lowerPrompt.includes('open duplex') || lowerPrompt.includes('full duplex')) {
      switchedTab = 'stream';
    }
    if (switchedTab) setActiveTab(switchedTab);

    const defaultPhotoPrompt = allImages.length > 1
      ? `Please analyze these ${allImages.length} uploaded photos in complete detail with cross-image comparison.`
      : 'Please analyze this photo/image in complete detail.';

    const userMsgId = `user-${Date.now()}`;
    const userMessageText = userPrompt || (documentAttachment ? `Analyze "${documentAttachment.fileName}"` : voiceNote?.transcription ? voiceNote.transcription : voiceNote ? 'Voice Note' : defaultPhotoPrompt);

    const userMessage: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: userMessageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      imageAttachment: allImages[0] || undefined,
      imageAttachments: allImages.length > 0 ? allImages : undefined,
      documentAttachment: documentAttachment || undefined,
      voiceNote: voiceNote || undefined,
      predictBadge: predictMode,
      empathyBadge: empathyMode,
      optimizeBadge: optimizeMode,
      visionBadge: allImages.length > 0,
    };

    // If the prompt was purely a standalone switch/command, confirm right away cleanly
    const wordCount = userPrompt.trim().split(/\s+/).filter(Boolean).length;
    if ((appliedAutoSwitches.length > 0 || switchedTab) && wordCount <= 6 && !userPrompt.includes('?') && !documentAttachment && !voiceNote) {
      setMessages((prev) => [...prev, userMessage]);
      const switchNotes = [...appliedAutoSwitches];
      if (switchedTab) switchNotes.push(`Opened ${switchedTab === 'graph' ? '3.0 Memory Vault' : switchedTab === 'connect' ? '3. Connect' : switchedTab}`);
      const confirmMsg: ChatMessage = {
        id: `clara-${Date.now()}`,
        sender: 'clara',
        text: `Done, ${currentUser.name}. Updated: ${switchNotes.join(', ')}.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        moduleOrigin: 'ClaraCore · Auto Command',
      };
      setMessages((prev) => [...prev, confirmMsg]);
      return;
    }

    setIsGenerating(true);
    setVoiceState('thinking');

    const stages = buildThinkingStages(userPrompt || voiceNote?.transcription || '', allImages, Boolean(voiceNote));
    let stageIdx = 0;
    const initialThinking = stages[0] || 'Clara is thinking...';
    setThinkingActivity(initialThinking);
    if (thinkingTimerRef.current) clearInterval(thinkingTimerRef.current);
    thinkingTimerRef.current = setInterval(() => {
      stageIdx = Math.min(stageIdx + 1, stages.length - 1);
      setThinkingActivity(stages[stageIdx]);
    }, 650);

    const claraMsgId = `clara-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const streamingStubMessage: ChatMessage = {
      id: claraMsgId,
      sender: 'clara',
      text: '',
      isStreaming: true,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      thinkingTrace: initialThinking,
      moduleOrigin: documentAttachment ? 'ClaraFiles · Document Analyzer' : 'ClaraBrain · Live Stream',
      predictBadge: predictMode,
      empathyBadge: empathyMode,
      optimizeBadge: optimizeMode,
      visionBadge: allImages.length > 0,
    };
    setMessages((prev) => [...prev, userMessage, streamingStubMessage]);

    let latestThinking = initialThinking;
    let latestMeta: any = null;
    let accumulatedStreamText = '';

    try {
      const historyTurns = liveMode ? -12 : -6;
      const history = messages.slice(historyTurns).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        content: (m.text || '').length > 1200 ? `${m.text.slice(0, 1200)}...` : (m.text || ''),
      }));

      const compactVaultContext = Array.isArray(learnedMemoryVault) && learnedMemoryVault.length > 0
        ? learnedMemoryVault.slice(0, 6).map((item: any) => ({
            id: item.id,
            label: item.label,
            category: item.category,
            tags: Array.isArray(item.tags) ? item.tags.slice(0, 4) : [],
          }))
        : undefined;

      const clientTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
      const clientTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      await claraApi.reasonStream(
        {
          prompt: userPrompt || (voiceNote?.transcription ? voiceNote.transcription : ''),
          persona: effectivePersona,
          language: effectiveLanguage,
          history,
          clientTime,
          clientTimezone,
          contextData: compactVaultContext ? { learnedMemoryVault: compactVaultContext } : undefined,
          userName: currentUser.name,
          image: allImages[0] ? {
            base64: allImages[0].base64,
            mimeType: allImages[0].mimeType,
            fileName: allImages[0].fileName,
          } : undefined,
          images: allImages.map((img) => ({
            base64: img.base64,
            mimeType: img.mimeType,
            fileName: img.fileName,
          })),
          audio: voiceNote && voiceNote.base64 ? {
            base64: voiceNote.base64,
            mimeType: voiceNote.mimeType || 'audio/webm',
            duration: voiceNote.durationSeconds,
            transcription: voiceNote.transcription,
          } : undefined,
          documentAttachment,
          predictMode,
          empathyMode,
          optimizeMode,
          liveMode,
          zacoBoostMode,
          reasoningEngine: effectiveEngine,
          connectionRoute: connectionManager.getActiveRouteType(),
          signal: abortController.signal,
        },
        {
          onStatus: (thinkingText) => {
            latestThinking = thinkingText;
            setThinkingActivity(thinkingText);
            setMessages((prev) =>
              prev.map((m) => (m.id === claraMsgId ? { ...m, thinkingTrace: thinkingText } : m))
            );
          },
          onChunk: (deltaText) => {
            if (!accumulatedStreamText && thinkingTimerRef.current) {
              clearInterval(thinkingTimerRef.current);
              thinkingTimerRef.current = null;
            }
            accumulatedStreamText += deltaText;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === claraMsgId ? { ...m, text: accumulatedStreamText, isStreaming: true } : m
              )
            );
          },
          onMetadata: (meta) => {
            latestMeta = meta;
            if (meta?.createdReminder) {
              refreshReminders();
            }
            const resolvedOrigin =
              (meta?.spaceSolverResult && meta?.aetherResult && meta?.holoDeckResult)
                ? 'ClaraSpace 3D · Swarm + SymPy + Aether + HoloDeck'
                : meta?.spaceSolverResult
                ? 'ClaraSpace 3D · Autonomous Orbital & Physics Solver'
                : meta?.aetherResult
                ? 'ClaraBrain · ClaraAether 3D Navigation'
                : meta?.holoDeckResult
                ? 'ClaraBrain · ClaraHoloDeck 3D Hologram'
                : meta?.pdfAttachment
                ? `Python PDF Engine (${meta.pdfAttachment.engineUsed})`
                : meta?.toolCall?.name === 'generate_image_with_api'
                ? 'ClaraStudio · generate_image_with_api'
                : meta?.documentSummary
                ? `ClaraFiles · ${meta.documentSummary.fileName}`
                : 'ClaraBrain';

            setMessages((prev) =>
              prev.map((m) => {
                if (m.id === userMsgId && meta?.userTranscript && typeof meta.userTranscript === 'string') {
                  const cleanTranscript = meta.userTranscript.trim();
                  if (cleanTranscript) {
                    return {
                      ...m,
                      text: m.text === 'Voice Note' || !m.text ? cleanTranscript : m.text,
                      voiceNote: m.voiceNote
                        ? { ...m.voiceNote, transcription: cleanTranscript }
                        : m.voiceNote,
                    };
                  }
                }
                if (m.id === claraMsgId) {
                  return {
                    ...m,
                    thinkingTrace: meta?.liveBrainStatus || meta?.thinking || latestThinking,
                    reasoning: meta?.reasoning,
                    groundingSources: meta?.groundingSources,
                    searchEngineUsed: meta?.searchEngineUsed,
                    liveSearchBadge: meta?.liveSearchBadge,
                    connectionRoute: meta?.connectionRoute || connectionManager.getActiveRouteType(),
                    moduleOrigin: resolvedOrigin,
                    generatedImage: meta?.generatedImage,
                    toolCall: meta?.toolCall,
                    preGenerationStage: meta?.preGenerationStage,
                    mediaAttachment: meta?.generatedImage
                      ? { type: 'image', url: meta.generatedImage.url }
                      : undefined,
                    pdfAttachment: meta?.pdfAttachment,
                    aetherResult: meta?.aetherResult,
                    holoDeckResult: meta?.holoDeckResult,
                    spaceSolverResult: meta?.spaceSolverResult,
                    createdReminder: meta?.createdReminder,
                    zacoBoost: meta?.zacoBoost,
                    tokenization: meta?.tokenization,
                    chunking: meta?.chunking,
                    selectiveFunctions: meta?.selectiveFunctions,
                    selfReflectingLoop: meta?.selfReflectingLoop,
                  };
                }
                return m;
              })
            );
          },
          onDone: (finalPayload) => {
            const finalText =
              latestMeta?.generatedImage && !finalPayload?.output
                ? ''
                : (finalPayload?.output || accumulatedStreamText || '').trim();
            setMessages((prev) =>
              prev.map((m) =>
                m.id === claraMsgId
                  ? {
                      ...m,
                      text: finalText || m.text,
                      isStreaming: false,
                    }
                  : m
              )
            );
            setLastVoiceResponse({
              output: finalText || accumulatedStreamText,
              thinking: latestThinking,
              reasoning: latestMeta?.reasoning,
            });
            if (finalText.trim() && latestMeta?.toolCall?.name !== 'generate_image_with_api') {
              const combinedUserText = [userPrompt, voiceNote?.transcription, latestMeta?.userTranscript]
                .filter(Boolean)
                .join(' ');
              if (wantsVoiceNoteReply(combinedUserText, Boolean(voiceNote))) {
                void handleGenerateVoiceNote(claraMsgId, finalText);
              } else {
                voiceEngine.speak(finalText, 'Kore', language);
              }
            }
          },
        }
      );

      // Ensure streaming flag is cleared cleanly if stream ends without explicit 'done'
      setMessages((prev) =>
        prev.map((m) => (m.id === claraMsgId && m.isStreaming ? { ...m, isStreaming: false } : m))
      );
    } catch (err: any) {
      if (err?.name === 'AbortError' || err?.message?.includes('cancelled by user') || abortController.signal.aborted) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === claraMsgId
              ? {
                  ...m,
                  text: m.text || 'Response paused.',
                  isStreaming: false,
                }
              : m
          )
        );
        return;
      }
      console.error('Neural processing error:', err);
      const errorMessageText = `Clara Neural Diagnostic: ${err.message || 'The Gemini cloud inference pipeline encountered an issue.'}`;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === claraMsgId
            ? {
                ...m,
                text: errorMessageText,
                isStreaming: false,
                thinkingTrace: 'Exception monitored by ClaraGuard supervisor.',
                reasoning: 'Transparent technical diagnostics surfaced.',
                moduleOrigin: 'ClaraGuard',
              }
            : m
        )
      );
      setLastVoiceResponse({
        output: errorMessageText,
        thinking: 'ClaraGuard: Network / API interruption logged.',
      });
    } finally {
      if (thinkingTimerRef.current) {
        clearInterval(thinkingTimerRef.current);
        thinkingTimerRef.current = null;
      }
      if (activeAbortControllerRef.current === abortController) {
        activeAbortControllerRef.current = null;
        setIsGenerating(false);
        setThinkingActivity('');
        setTranscript('');
      }
    }
  };

  return (
    <div className="flex flex-col h-dvh overflow-hidden bg-slate-950 text-slate-100 selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* Universal Header with Brain Thinking Indicator & Name-Switch + 3.0 Memory Vault + 3. Connect */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        persona={persona}
        setPersona={setPersona}
        language={language}
        setLanguage={setLanguage}
        isWakeWordEnabled={isWakeWordEnabled}
        toggleWakeWord={handleToggleWakeWord}
        isOnline={isOnline}
        onSimulateWakeWord={handleSimulateWakeWord}
        currentUser={currentUser}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
        isGenerating={isGenerating}
        thinkingActivity={thinkingActivity}
        voiceState={voiceState}
        speakingText={speakingText}
        onCancelGenerating={handleCancelGenerating}
        onStopVoice={() => {
          voiceEngine.stopSpeaking();
          voiceEngine.stopListening();
          setSpeakingText(null);
          setLastVoiceResponse(null);
          setTranscript('');
        }}
      />

      {/* Function #56: Dismissible Due Smart Reminder Alert Toast */}
      {dueReminderAlert && (
        <div className="fixed top-16 right-4 z-50 max-w-sm bg-slate-900/95 border-2 border-amber-400/80 rounded-2xl p-3.5 shadow-[0_0_24px_rgba(245,158,11,0.45)] flex items-start gap-3">
          <Bell className="w-5 h-5 text-amber-300 shrink-0 mt-0.5 animate-bounce" />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-amber-200">Clara Smart Reminder Due</div>
            <p className="text-xs text-slate-100 mt-0.5 break-words">{dueReminderAlert.title}</p>
            <div className="flex items-center gap-2 mt-2">
              <button
                type="button"
                onClick={async () => {
                  const target = dueReminderAlert;
                  setDueReminderAlert(null);
                  try {
                    await claraApi.updateReminder(target.id, { completed: true, lastTriggeredAt: new Date().toISOString() });
                    refreshReminders();
                  } catch {}
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold inline-flex items-center gap-1"
              >
                <Check className="w-3 h-3" />
                <span>Mark Done</span>
              </button>
              <button
                type="button"
                onClick={() => setDueReminderAlert(null)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px]"
              >
                Dismiss
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDueReminderAlert(null)}
            className="text-slate-400 hover:text-white p-0.5"
            aria-label="Close reminder"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main View Area: Open, Plain Text Vertical Flow */}
      <main className="flex-1 min-h-0 flex flex-col overflow-hidden max-w-4xl lg:max-w-5xl w-full mx-auto px-2 sm:px-6 relative">
        {activeTab === 'chat' && (
          <div
            className={
              messages.length <= 1 && !isGenerating
                ? 'flex flex-col pt-2'
                : 'flex-1 min-h-0 flex flex-col overflow-hidden'
            }
          >
            {/* Clean Plain-Text Conversation Timeline */}
            <ChatTimeline
              messages={messages}
              onSpeak={handleSpeak}
              onGenerateVoiceNote={handleGenerateVoiceNote}
              isGenerating={isGenerating}
              thinkingActivity={thinkingActivity}
              onClearHistory={handleClearHistory}
              liveMode={liveMode}
              speakingText={speakingText}
              onCancelGenerating={handleCancelGenerating}
              reasoningEngine={reasoningEngine}
              userName={currentUser.name}
              userPhoto={currentUser.photo}
              predictMode={predictMode}
              empathyMode={empathyMode}
              isCompactInitial={messages.length <= 1 && !isGenerating}
              onSelectClaraEmotion={() => {
                setEmpathyMode(true);
                stageStarterDraft('Clara Emotion: Sense my current emotional mood and give me warm, uplifting clarity.', 'Clara Emotion');
              }}
              onSelectClaraEmpathy={() => {
                setEmpathyMode(true);
                stageStarterDraft('Clara Empathy: Listen closely and support me with calm, encouraging guidance.', 'Clara Empathy');
              }}
              onSelectClaraPredict={() => {
                setPredictMode(true);
                stageStarterDraft('Clara Predict: Forecast key priorities, opportunities, and next steps ahead for me.', 'Clara Predict');
              }}
              onSelectForYou={() => {
                const timeGreeting = getTimeBasedGreeting();
                stageStarterDraft(`For You (${timeGreeting}): Create a personalized highlights briefing, smart ideas, and quick wins for ${currentUser.name} right now.`, 'For You');
              }}
            />

            {/* Input Console with Photo Attachment & Command-Driven Controls */}
            <InputConsole
              onSendMessage={handleSendMessage}
              voiceState={voiceState}
              onToggleVoice={handleToggleVoice}
              onSimulateWakeWord={handleSimulateWakeWord}
              isGenerating={isGenerating}
              predictMode={predictMode}
              setPredictMode={setPredictMode}
              empathyMode={empathyMode}
              setEmpathyMode={setEmpathyMode}
              optimizeMode={optimizeMode}
              setOptimizeMode={setOptimizeMode}
              liveMode={liveMode}
              setLiveMode={setLiveMode}
              zacoBoostMode={zacoBoostMode}
              setZacoBoostMode={setZacoBoostMode}
              language={language}
              reasoningEngine={reasoningEngine}
              setReasoningEngine={setReasoningEngine}
              currentUser={currentUser}
              onOpenProfileModal={() => setIsLoginModalOpen(true)}
              onToggleSendWithPhoto={handleToggleSendWithPhoto}
              onCancelGenerating={handleCancelGenerating}
              draftPrompt={draftPromptRequest}
              onClearDraftPrompt={() => setDraftPromptRequest(null)}
            />
          </div>
        )}

        {/* Master 1: ClaraBrain */}
        {activeTab === 'brain' && (
          <div className="flex-1 overflow-y-auto">
            <BrainView
              persona={persona}
              setPersona={setPersona}
              language={language}
              setLanguage={setLanguage}
              onSendToChat={(prompt) => {
                setActiveTab('chat');
                handleSendMessage(prompt);
              }}
            />
          </div>
        )}

        {/* Master 2: ClaraVoice */}
        {activeTab === 'voice' && (
          <div className="flex-1 overflow-y-auto">
            <VoiceView
              isWakeWordEnabled={isWakeWordEnabled}
              toggleWakeWord={handleToggleWakeWord}
              onSimulateWakeWord={handleSimulateWakeWord}
            />
          </div>
        )}

        {/* Master 3: ClaraConnect (Gmail, WhatsApp, Google Calendar) */}
        {activeTab === 'connect' && (
          <div className="flex-1 overflow-y-auto">
            <ConnectView />
          </div>
        )}

        {/* Master 4: ClaraDaily */}
        {activeTab === 'daily' && (
          <div className="flex-1 overflow-y-auto">
            <DailyView />
          </div>
        )}

        {/* Master 5: ClaraFiles */}
        {activeTab === 'files' && (
          <div className="flex-1 overflow-y-auto">
            <FilesView />
          </div>
        )}

        {/* Master 6: ClaraStudio */}
        {activeTab === 'studio' && (
          <div className="flex-1 overflow-y-auto">
            <StudioView />
          </div>
        )}

        {/* Master 7: ClaraCoder */}
        {activeTab === 'coder' && (
          <div className="flex-1 overflow-y-auto">
            <CoderView />
          </div>
        )}

        {/* Master 8: ClaraSearch */}
        {activeTab === 'search' && (
          <div className="flex-1 overflow-y-auto">
            <SearchView />
          </div>
        )}

        {/* Infinite Cloud Training Studio */}
        {activeTab === 'training' && (
          <div className="flex-1 overflow-y-auto">
            <TrainingView
              onSendToChat={(prompt) => {
                setActiveTab('chat');
                handleSendMessage(prompt);
              }}
            />
          </div>
        )}

        {/* Master 9: ClaraUI */}
        {activeTab === 'ui' && (
          <div className="flex-1 overflow-y-auto">
            <UIView />
          </div>
        )}

        {/* Master 10: ClaraGuard */}
        {activeTab === 'guard' && (
          <div className="flex-1 overflow-y-auto">
            <GuardView />
          </div>
        )}

        {/* Mandate Pillar 1: Multimodal Vision & Photo Analysis */}
        {activeTab === 'vision' && (
          <div className="flex-1 overflow-y-auto">
            <VisionView
              onSendToChat={(prompt, image) => {
                setActiveTab('chat');
                handleSendMessage(prompt, image);
              }}
            />
          </div>
        )}

        {/* Mandate Pillar 2: ClaraPredict (Predictive Analytics) */}
        {activeTab === 'predict' && (
          <div className="flex-1 overflow-y-auto">
            <PredictView
              onSendToChat={(prompt) => {
                setActiveTab('chat');
                setPredictMode(true);
                handleSendMessage(prompt);
              }}
            />
          </div>
        )}

        {/* Mandate Pillar 3: ClaraEmpathy (Emotional Intelligence & Motivation) */}
        {activeTab === 'empathy' && (
          <div className="flex-1 overflow-y-auto">
            <EmpathyView
              onSendToChat={(prompt) => {
                setActiveTab('chat');
                setEmpathyMode(true);
                handleSendMessage(prompt);
              }}
            />
          </div>
        )}

        {/* Mandate Pillar 4: ClaraOptimize (Efficiency Engine) */}
        {activeTab === 'optimize' && (
          <div className="flex-1 overflow-y-auto">
            <OptimizeView
              onSendToChat={(prompt) => {
                setActiveTab('chat');
                setOptimizeMode(true);
                handleSendMessage(prompt);
              }}
            />
          </div>
        )}

        {/* Gaming Function & Pole Gaming Arena */}
        {activeTab === 'gaming' && (
          <div className="flex-1 overflow-y-auto">
            <GamingView
              onSendToChat={(prompt) => {
                setActiveTab('chat');
                handleSendMessage(prompt);
              }}
            />
          </div>
        )}

        {/* Technical Niche: AI/ML Engineering Hub */}
        {activeTab === 'aiml' && (
          <div className="flex-1 overflow-y-auto">
            <AimlTechnicalView
              onSendToChat={(prompt) => {
                setActiveTab('chat');
                handleSendMessage(prompt);
              }}
            />
          </div>
        )}

        {/* Supercharged Capability 1: Autonomous System & Device Action Bridge (ClaraOS-Link) */}
        {activeTab === 'oslink' && (
          <div className="flex-1 overflow-y-auto">
            <ClaraOSLinkView
              onSendToChat={(prompt) => {
                setActiveTab('chat');
                handleSendMessage(prompt);
              }}
            />
          </div>
        )}

        {/* Supercharged Capability 2: Real-Time Full-Duplex Voice Duplex (ClaraStream) */}
        {activeTab === 'stream' && (
          <div className="flex-1 overflow-y-auto">
            <ClaraStreamView
              onSendToChat={(prompt) => {
                setActiveTab('chat');
                handleSendMessage(prompt);
              }}
            />
          </div>
        )}

        {/* Supercharged Capability 3: 3D Knowledge & Memory Map Visualizer (ClaraGraph UI) */}
        {activeTab === 'graph' && (
          <div className="flex-1 overflow-y-auto">
            <ClaraGraphView
              onSendToChat={(prompt) => {
                setActiveTab('chat');
                handleSendMessage(prompt);
              }}
            />
          </div>
        )}

        {/* Function 43: ClaraAether — Relativistic Space Navigation & Time-Dilation Mission Computer */}
        {activeTab === 'aether' && (
          <div className="flex-1 overflow-y-auto p-3 md:p-5">
            <ClaraAetherStudio
              onSendToChat={(prompt) => {
                setActiveTab('chat');
                handleSendMessage(prompt);
              }}
            />
          </div>
        )}

        {/* Function 44: ClaraHoloDeck — Live Equation-to-3D Hologram Reality Sculptor */}
        {activeTab === 'holodeck' && (
          <div className="flex-1 overflow-y-auto p-3 md:p-5">
            <ClaraHoloDeckStudio
              onSendToChat={(prompt) => {
                setActiveTab('chat');
                handleSendMessage(prompt);
              }}
            />
          </div>
        )}
      </main>

      {/* Dynamic User Login & Identity Switcher Modal */}
      <UserLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        currentUser={currentUser}
        onLogin={handleLogin}
      />

    </div>
  );
}
