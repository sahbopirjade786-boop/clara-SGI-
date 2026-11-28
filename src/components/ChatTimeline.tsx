import React, { useState, useRef, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Archive,
  Clock,
  RotateCcw,
  X,
  FileText,
  Download,
  Code2,
  Terminal,
  Eye,
  Brain,
  Heart,
  TrendingUp,
  Sparkles,
  Bell,
  AudioLines,
  Loader2,
} from 'lucide-react';
import { ChatMessage } from '../types/clara';
import { VoiceNoteBubble } from './VoiceNoteBubble';
import { PdfDocumentSheetModal } from './PdfDocumentSheetModal';
import { ClaraAetherStudio } from './masters/ClaraAetherStudio';
import { ClaraHoloDeckStudio } from './masters/ClaraHoloDeckStudio';
import { ScrollFadeViewport } from './ScrollFadeViewport';

interface ChatTimelineProps {
  messages: ChatMessage[];
  onSpeak: (text: string) => void;
  onGenerateVoiceNote?: (msgId: string, text: string) => void;
  isGenerating: boolean;
  thinkingActivity?: string;
  onClearHistory?: () => void;
  onRestoreArchive?: (archiveMessages: ChatMessage[]) => void;
  liveMode?: boolean;
  speakingText?: string | null;
  onCancelGenerating?: () => void;
  reasoningEngine?: 'duo' | 'hybrid' | 'gemini' | 'chatgpt';
  userName?: string;
  userPhoto?: string;
  predictMode?: boolean;
  empathyMode?: boolean;
  onSelectClaraEmotion?: () => void;
  onSelectClaraEmpathy?: () => void;
  onSelectClaraPredict?: () => void;
  onSelectForYou?: () => void;
  isCompactInitial?: boolean;
}

const getCompletedBrainLabel = (msg: ChatMessage, userName: string): string => {
  const cleanedTrace = (msg.thinkingTrace || '')
    .replace(/\[(?:THINKING_TRACE|REASONING|OUTPUT|LIVE_STATUS|STEP \d+[^\]]*)\]\s*:?/gi, '')
    .replace(/^LIVE_STATUS\s*[:\-]\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (
    cleanedTrace &&
    !/^(thinking\.{0,3}|analyzing\.{0,3}|processing\.{0,3}|cognitive intent analyzed|verified via snr)/i.test(cleanedTrace)
  ) {
    return cleanedTrace.length > 94 ? `${cleanedTrace.slice(0, 91)}…` : cleanedTrace;
  }

  const snippetWords = (msg.text || '')
    .replace(/\*+/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .slice(0, 5)
    .join(' ');
  const topicSnippet = snippetWords || `${userName}'s query`;

  if (msg.id.startsWith('init-') || msg.moduleOrigin?.includes('Identity Switcher')) {
    return `Loaded ${userName}'s active session & time-aware greeting at ${msg.timestamp}`;
  }
  if (msg.toolCall?.name === 'generate_image_with_api') {
    return `Pre-Generation Status -> Lighting & Rendering -> generate_image_with_api`;
  }
  if (msg.generatedImage) {
    return `Rendered "${topicSnippet}" artwork & verified image export`;
  }
  if (msg.pdfAttachment) {
    return `Compiled illustrated "${msg.pdfAttachment.title || topicSnippet}" PDF`;
  }
  if (msg.aetherResult || msg.holoDeckResult || msg.spaceSolverResult) {
    return `Solved spatial math & constraints for "${topicSnippet}"`;
  }
  if (msg.visionBadge) {
    return `Examined ${userName}'s attached photo for "${topicSnippet}"`;
  }
  if (msg.groundingSources && msg.groundingSources.length > 0) {
    return `Cross-checked ${msg.groundingSources.length} live sources on "${topicSnippet}"`;
  }
  if (msg.predictBadge || msg.moduleOrigin === 'ClaraPredict') {
    return `Projected trajectories & key shifts for "${topicSnippet}"`;
  }
  if (msg.empathyBadge || msg.moduleOrigin === 'ClaraEmpathy') {
    return `Shaped supportive clarity around "${topicSnippet}"`;
  }
  return `Cross-verified "${topicSnippet}" logic & insight via SNR`;
};

const renderCleanPlainTextWithBold = (text: string): React.ReactNode => {
  if (!text) return null;
  // Normalize any stray markdown hash headings into **bold** outside code fences
  const fenceParts = text.split(/(```[\s\S]*?```)/g);
  const normalized = fenceParts
    .map((part, i) => {
      if (i % 2 === 1) return part;
      return part.replace(/^\s{0,3}#{1,6}\s+(.+?)\s*#*$/gm, (_m, h) => {
        const clean = String(h || '').replace(/^\*+|\*+$/g, '').trim();
        return clean ? `**${clean}**` : '';
      });
    })
    .join('');

  const segments = normalized.split(/(\*\*[^*\n]+\*\*)/g);
  return segments.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
};

export const ChatTimeline: React.FC<ChatTimelineProps> = ({
  messages,
  onSpeak,
  onGenerateVoiceNote,
  isGenerating,
  thinkingActivity = '',
  onClearHistory,
  onRestoreArchive,
  speakingText,
  onCancelGenerating,
  userName = 'Zain',
  userPhoto,
  predictMode = false,
  empathyMode = false,
  onSelectClaraEmotion,
  onSelectClaraEmpathy,
  onSelectClaraPredict,
  onSelectForYou,
  isCompactInitial = false,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showArchiveModal, setShowArchiveModal] = useState<boolean>(false);
  const [archivedSessions, setArchivedSessions] = useState<any[]>([]);
  const [expandedPythonCodeIds, setExpandedPythonCodeIds] = useState<Record<string, boolean>>({});
  const [previewPdfModal, setPreviewPdfModal] = useState<ChatMessage['pdfAttachment'] | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const timelineScrollRef = useRef<HTMLDivElement | null>(null);
  const prevMsgCountRef = useRef<number>(messages.length);

  useEffect(() => {
    if (isCompactInitial) {
      prevMsgCountRef.current = messages.length;
      return;
    }
    const countChanged = messages.length !== prevMsgCountRef.current;
    prevMsgCountRef.current = messages.length;
    const scroller = timelineScrollRef.current;
    const isNearBottom = !scroller || scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 140;

    if (countChanged || isNearBottom) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, isGenerating, thinkingActivity, isCompactInitial]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const togglePythonCode = (id: string) => {
    setExpandedPythonCodeIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const openArchiveViewer = () => {
    try {
      const stored = localStorage.getItem('clara_archived_sessions');
      if (stored) {
        setArchivedSessions(JSON.parse(stored));
      } else {
        setArchivedSessions([]);
      }
    } catch {
      setArchivedSessions([]);
    }
    setShowArchiveModal(true);
  };

  const renderNeonActionButtons = () => (
    <div className="pt-1.5 flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={onSelectClaraEmotion}
        title="Activate Clara Empathy and load starter draft in input box (will not auto-send)"
        className="min-w-[172px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide border border-fuchsia-400/90 bg-fuchsia-950/40 text-fuchsia-100 shadow-[0_0_14px_rgba(232,121,249,0.55),inset_0_0_8px_rgba(232,121,249,0.18)] hover:bg-fuchsia-900/50 hover:shadow-[0_0_22px_rgba(232,121,249,0.85)] transition-all"
      >
        <Sparkles className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />
        <span>Clara Emotion</span>
      </button>

      <button
        type="button"
        onClick={onSelectClaraEmpathy}
        title="Activate Clara Empathy and load starter draft in input box (will not auto-send)"
        className={`min-w-[172px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide border transition-all ${
          empathyMode
            ? 'border-violet-300 bg-violet-950/60 text-violet-50 shadow-[0_0_20px_rgba(167,139,250,0.85),inset_0_0_10px_rgba(167,139,250,0.28)]'
            : 'border-violet-400/90 bg-violet-950/35 text-violet-100 shadow-[0_0_14px_rgba(167,139,250,0.55),inset_0_0_8px_rgba(167,139,250,0.18)] hover:bg-violet-900/50 hover:shadow-[0_0_22px_rgba(167,139,250,0.85)]'
        }`}
      >
        <Heart className="w-3.5 h-3.5 text-violet-300 shrink-0" />
        <span>Clara Empathy</span>
      </button>

      <button
        type="button"
        onClick={onSelectClaraPredict}
        title="Activate Clara Predict and load starter draft in input box (will not auto-send)"
        className={`min-w-[172px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide border transition-all ${
          predictMode
            ? 'border-cyan-300 bg-cyan-950/60 text-cyan-50 shadow-[0_0_20px_rgba(34,211,238,0.85),inset_0_0_10px_rgba(34,211,238,0.28)]'
            : 'border-cyan-400/90 bg-cyan-950/35 text-cyan-100 shadow-[0_0_14px_rgba(34,211,238,0.55),inset_0_0_8px_rgba(34,211,238,0.18)] hover:bg-cyan-900/50 hover:shadow-[0_0_22px_rgba(34,211,238,0.85)]'
        }`}
      >
        <TrendingUp className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
        <span>Clara Predict</span>
      </button>

      <button
        type="button"
        onClick={onSelectForYou}
        title="Load a personalized starter draft in input box (will not auto-send)"
        className="min-w-[172px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide border border-emerald-400/90 bg-emerald-950/35 text-emerald-100 shadow-[0_0_14px_rgba(52,211,153,0.55),inset_0_0_8px_rgba(52,211,153,0.18)] hover:bg-emerald-900/50 hover:shadow-[0_0_22px_rgba(52,211,153,0.85)] transition-all"
      >
        <Sparkles className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
        <span>For You</span>
      </button>
    </div>
  );

  const contentVersion = `${messages.length}-${messages[messages.length - 1]?.text?.length || 0}-${isGenerating ? 1 : 0}`;

  return (
    <>
      <ScrollFadeViewport
        variant="timeline"
        enabled={!isCompactInitial}
        scrollRef={timelineScrollRef}
        contentVersion={contentVersion}
        wrapperClassName={isCompactInitial ? 'flex flex-col' : 'relative flex-1 min-h-0 flex flex-col'}
        className={
          isCompactInitial
            ? 'px-3 sm:px-6 pt-3 pb-2 space-y-3'
            : 'flex-1 overflow-y-auto px-3 sm:px-6 py-4 space-y-5 scroll-smooth'
        }
      >
      {/* Subtle session actions */}
      {messages.length > 0 && (
        <div className="flex items-center justify-end gap-4 text-xs text-slate-500">
          <button
            type="button"
            onClick={openArchiveViewer}
            className="flex items-center gap-1 hover:text-slate-200 transition-colors"
            title="View past sessions"
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Archives</span>
          </button>
          {onClearHistory && (
            <button
              type="button"
              onClick={onClearHistory}
              className="hover:text-rose-300 transition-colors"
              title="Start fresh conversation"
            >
              Clear Chat
            </button>
          )}
        </div>
      )}

      {messages.length === 0 && (
        <div className="flex flex-col items-start text-left py-4 px-1 text-slate-300 space-y-3">
          <div>
            <h2 className="text-xl font-semibold text-white">Clara ZI</h2>
            <p className="text-sm text-slate-400 mt-1">
              Ask anything below or tap a mode to begin.
            </p>
          </div>
          {renderNeonActionButtons()}
        </div>
      )}

      {messages.map((msg, idx) => {
        const isClara = msg.sender === 'clara';
        const isSpeakingThis = speakingText === msg.text;
        const isGreeting =
          isClara &&
          (idx === 0 ||
            msg.id.startsWith('init-') ||
            msg.moduleOrigin === 'ClaraCore · Identity Switcher');
        const hasTextContent = Boolean(msg.text && msg.text.trim().length > 0);
        const showMessageText =
          hasTextContent &&
          (isClara ||
            !msg.voiceNote ||
            (msg.text !== 'Voice Note' &&
              msg.text !== 'Voice message' &&
              msg.text !== msg.voiceNote.transcription));

        if (!isClara) {
          // User Message: Clean plain text flowing top to bottom with NO rectangle box & ONLY a small photo badge next to userName
          const rawPhotos =
            msg.imageAttachments && msg.imageAttachments.length > 0
              ? msg.imageAttachments
              : msg.imageAttachment
              ? [msg.imageAttachment]
              : [];
          const manualUploadedPhotos = rawPhotos.filter(
            (img) => !userPhoto || img.base64 !== userPhoto
          );

          return (
            <article key={msg.id} className="w-full max-w-3xl space-y-1.5 pt-1">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                {userPhoto && (
                  <img
                    src={userPhoto}
                    alt={userName}
                    className="w-5 h-5 rounded-full object-cover border border-cyan-400/70 shrink-0"
                  />
                )}
                <span className="font-semibold text-cyan-300">{userName}</span>
                <span aria-hidden="true">·</span>
                <time>{msg.timestamp}</time>
              </div>

              {manualUploadedPhotos.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-0.5">
                  {manualUploadedPhotos.map((img, i) => (
                    <img
                      key={i}
                      src={img.previewUrl || img.base64}
                      alt={img.fileName || `Photo ${i + 1}`}
                      className="h-16 w-16 object-cover rounded-lg border border-slate-800"
                    />
                  ))}
                </div>
              )}

              {msg.voiceNote && (
                <VoiceNoteBubble voiceNote={msg.voiceNote} isUser={true} />
              )}

              {msg.documentAttachment && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-teal-950/70 border border-teal-500/50 text-xs text-teal-200">
                  <FileText className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                  <span className="font-semibold">{msg.documentAttachment.fileName}</span>
                  {msg.documentAttachment.sizeBytes ? (
                    <span className="text-[10px] text-teal-300/80 font-mono">
                      ({Math.max(1, Math.round(msg.documentAttachment.sizeBytes / 1024))} KB)
                    </span>
                  ) : null}
                </div>
              )}

              {showMessageText && msg.text && (
                <div className="text-[15px] leading-7 text-slate-200 whitespace-pre-wrap break-words">
                  {msg.text}
                </div>
              )}
            </article>
          );
        }

        // Clara ZI Answer: Plain text top-to-bottom + glowing neon blue Brain + live action right above answer
        const brainActivityText = getCompletedBrainLabel(msg, userName);

        return (
          <article key={msg.id} className="w-full max-w-3xl text-slate-100 space-y-2 pb-2 border-b border-slate-900/60 last:border-b-0">
            {/* Every reply starts with a neon brain icon in front & fresh blinking-style status line right beside it */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Brain className="w-4 h-4 shrink-0 text-cyan-300 neon-brain-icon" />
                <span
                  className="text-xs font-medium text-cyan-200 neon-status-blinking truncate"
                  title={brainActivityText}
                >
                  {brainActivityText}
                </span>
                <span
                  aria-hidden="true"
                  className="inline-block w-1.5 h-3.5 rounded-[1px] bg-cyan-300/90 neon-blink-dot shrink-0 shadow-[0_0_8px_rgba(34,211,238,0.9)]"
                />
              </div>

              <div className="flex items-center gap-1.5 shrink-0 text-xs text-slate-500">
                {msg.isStreaming && onCancelGenerating && (
                  <button
                    type="button"
                    onClick={onCancelGenerating}
                    className="px-2 py-0.5 rounded bg-rose-950/70 border border-rose-500/50 text-[11px] text-rose-300 hover:text-white mr-1 transition-colors"
                  >
                    Stop
                  </button>
                )}
                <span className="font-semibold text-indigo-300 hidden sm:inline">Clara ZI</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <time>{msg.timestamp}</time>
                {hasTextContent && (
                  <>
                    <button
                      type="button"
                      onClick={() => onSpeak(msg.text)}
                      title={isSpeakingThis ? 'Stop speaking' : 'Read aloud'}
                      className={`p-1 rounded transition-colors ${
                        isSpeakingThis
                          ? 'text-sky-400 hover:text-sky-300'
                          : 'text-slate-500 hover:text-slate-200'
                      }`}
                    >
                      {isSpeakingThis ? (
                        <VolumeX className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                    {onGenerateVoiceNote && !isGreeting && !msg.voiceNote && (
                      <button
                        type="button"
                        onClick={() => onGenerateVoiceNote(msg.id, msg.text)}
                        disabled={msg.isVoiceNoteGenerating}
                        title="Reply as Voice Note"
                        className="p-1 text-slate-500 hover:text-cyan-300 rounded transition-colors disabled:opacity-50"
                      >
                        {msg.isVoiceNoteGenerating ? (
                          <Loader2 className="w-4 h-4 animate-spin text-cyan-300" />
                        ) : (
                          <AudioLines className="w-4 h-4" />
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.text)}
                      title="Copy response"
                      className="p-1 text-slate-500 hover:text-slate-200 rounded transition-colors"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>

            {msg.isVoiceNoteGenerating && !msg.voiceNote && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-xs text-cyan-200">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-300 shrink-0" />
                <span>Synthesizing Clara Voice Note...</span>
              </div>
            )}

            {msg.voiceNote && (
              <VoiceNoteBubble voiceNote={msg.voiceNote} isUser={false} />
            )}

            {msg.createdReminder && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-950/70 border border-amber-500/60 text-xs text-amber-200">
                <Bell className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>
                  Reminder scheduled: <strong>{msg.createdReminder.title}</strong> ({new Date(msg.createdReminder.dueAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
                </span>
              </div>
            )}

            {/* Pure Plain Text Output with Clean Bold Headings & Bullets flowing naturally top to bottom */}
            {(showMessageText || msg.isStreaming) && (
              <div className="max-w-none text-[15px] leading-7 text-slate-100 whitespace-pre-wrap break-words">
                {msg.text ? renderCleanPlainTextWithBold(msg.text) : (
                  <span className="text-slate-400 text-sm italic">Streaming live response...</span>
                )}
                {msg.isStreaming && (
                  <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-cyan-300 animate-pulse rounded-[1px]" />
                )}
              </div>
            )}

            {/* Pre-generation stage fallback if text wasn't populated */}
            {!showMessageText && msg.preGenerationStage && (
              <div className="text-sm leading-6 text-slate-200 space-y-1">
                <p>
                  <strong className="text-white">Pre-Generation Status:</strong> {msg.preGenerationStage.status}
                </p>
                <p>
                  <strong className="text-white">Lighting &amp; Rendering Stage:</strong> {msg.preGenerationStage.lightingRendering}
                </p>
              </div>
            )}

            {/* Glowing Neon Buttons directly under Greeting with no big empty space */}
            {isGreeting && renderNeonActionButtons()}

            {/* Generated Artwork / External Clear-Photo Tool Output */}
            {msg.generatedImage && (
              <div className="pt-2 space-y-2 max-w-lg">
                {msg.generatedImage.svgCode && msg.generatedImage.url.startsWith('data:image/svg') ? (
                  <div
                    className="rounded-xl overflow-hidden bg-slate-950 p-2"
                    dangerouslySetInnerHTML={{ __html: msg.generatedImage.svgCode }}
                  />
                ) : (
                  <img
                    src={msg.generatedImage.url}
                    alt={msg.generatedImage.optimizedPrompt || msg.generatedImage.caption || 'Generated clear photo'}
                    className="w-full max-h-[28rem] object-contain rounded-xl border border-slate-800/80 shadow-lg"
                  />
                )}
                <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
                  <span className="truncate font-mono text-cyan-300/90">
                    {msg.toolCall?.name === 'generate_image_with_api'
                      ? `generate_image_with_api · ${msg.toolCall.resolution || msg.generatedImage.resolution || 'HD Clear'}`
                      : (msg.generatedImage.caption || msg.generatedImage.model || 'Generated image')}
                  </span>
                  <a
                    href={msg.generatedImage.url}
                    download={`clara-photo-${Date.now()}.${msg.generatedImage.url.startsWith('data:image/svg') ? 'svg' : 'jpg'}`}
                    className="text-indigo-400 hover:text-indigo-300 shrink-0 font-medium"
                  >
                    Download
                  </a>
                </div>
              </div>
            )}

            {/* Legacy Media Attachment */}
            {!msg.generatedImage && msg.mediaAttachment && (
              <div className="pt-2">
                {msg.mediaAttachment.type === 'vector_image' && msg.mediaAttachment.content && (
                  <div
                    className="rounded-xl overflow-hidden max-w-lg"
                    dangerouslySetInnerHTML={{ __html: msg.mediaAttachment.content }}
                  />
                )}
                {msg.mediaAttachment.type === 'image' && msg.mediaAttachment.url && (
                  <img
                    src={msg.mediaAttachment.url}
                    alt="Generated media"
                    className="rounded-xl max-w-md w-full object-cover"
                  />
                )}
              </div>
            )}

            {/* On-demand Color PDF Attachment actions */}
            {msg.pdfAttachment && (
              <div className="pt-2 space-y-2">
                <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <FileText className="w-4 h-4 text-cyan-400" />
                    {msg.pdfAttachment.title || msg.pdfAttachment.fileName}
                  </span>
                  <span className="text-slate-500">
                    {msg.pdfAttachment.pageCount || 1}p · {msg.pdfAttachment.fileSizeFormatted || 'PDF'}
                  </span>
                  <a
                    href={msg.pdfAttachment.downloadUrl || msg.pdfAttachment.url}
                    download={msg.pdfAttachment.fileName}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-semibold shadow-[0_0_12px_rgba(34,211,238,0.4)] transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewPdfModal(msg.pdfAttachment!)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-indigo-500/60 text-indigo-300 hover:text-white hover:bg-indigo-950/60 font-medium transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Open &amp; Read</span>
                  </button>
                  {msg.pdfAttachment.pythonCode && (
                    <button
                      type="button"
                      onClick={() => togglePythonCode(msg.id)}
                      className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-200"
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      <span>{expandedPythonCodeIds[msg.id] ? 'Hide Code' : 'View Code'}</span>
                      {expandedPythonCodeIds[msg.id] ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                  )}
                </div>

                {expandedPythonCodeIds[msg.id] && msg.pdfAttachment.pythonCode && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-mono flex items-center gap-1.5">
                        <Code2 className="w-3.5 h-3.5" />
                        Python ({msg.pdfAttachment.engineUsed})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(`py-${msg.id}`, msg.pdfAttachment!.pythonCode)}
                        className="text-slate-400 hover:text-white"
                      >
                        {copiedId === `py-${msg.id}` ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <ScrollFadeViewport
                      variant="compact"
                      wrapperClassName="relative rounded-xl bg-slate-900/70"
                      className="font-mono text-xs text-slate-200 p-3 overflow-x-auto max-h-60 overflow-y-auto"
                    >
                      <pre className="whitespace-pre font-mono text-xs text-slate-200">
                        {msg.pdfAttachment.pythonCode}
                      </pre>
                    </ScrollFadeViewport>
                  </div>
                )}
              </div>
            )}

            {/* Interactive 3D Studios when triggered by prompt */}
            {msg.aetherResult && (
              <div className="pt-2">
                <ClaraAetherStudio initialMission={msg.aetherResult} />
              </div>
            )}

            {msg.holoDeckResult && (
              <div className="pt-2">
                <ClaraHoloDeckStudio initialSurface={msg.holoDeckResult} />
              </div>
            )}

            {/* Clean Inline Grounding Sources */}
            {msg.groundingSources && msg.groundingSources.length > 0 && (
              <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                <span>Sources:</span>
                {msg.groundingSources.map((source, idx) => (
                  <a
                    key={idx}
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 hover:underline"
                    title={source.snippet || source.title || source.uri}
                  >
                    <ExternalLink className="w-3 h-3 shrink-0" />
                    <span className="truncate max-w-[220px]">{source.title || source.uri}</span>
                  </a>
                ))}
              </div>
            )}
          </article>
        );
      })}

      {/* Live Real-Time Status Update Right Before Answer (only if no streaming bubble is active) */}
      {isGenerating && !messages.some((m) => m.isStreaming) && (
        <article className="w-full max-w-3xl space-y-1.5 pt-1 pb-2" aria-live="polite" role="status">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-cyan-200 min-w-0">
              <Brain className="w-4 h-4 shrink-0 text-cyan-300 neon-brain-icon" />
              <span className="font-medium neon-status-blinking truncate">
                {thinkingActivity || `Weaving Stream Alpha & Beta on ${userName}'s prompt...`}
              </span>
              <span
                aria-hidden="true"
                className="inline-block w-1.5 h-4 rounded-[1px] bg-cyan-300 neon-blink-dot shrink-0 shadow-[0_0_8px_rgba(34,211,238,0.95)]"
              />
            </div>
            {onCancelGenerating && (
              <button
                type="button"
                onClick={onCancelGenerating}
                className="text-[11px] text-slate-400 hover:text-rose-300 transition-colors shrink-0"
              >
                Stop
              </button>
            )}
          </div>
        </article>
      )}

      {/* Auto-scroll anchor */}
      <div ref={messagesEndRef} />
      </ScrollFadeViewport>

      {/* Past Archived Sessions Modal */}
      {showArchiveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Archive className="w-4 h-4 text-indigo-400" />
                <div>
                  <h3 className="font-bold text-sm text-white">Past Session Archives</h3>
                  <p className="text-[11px] text-slate-400">Saved session history</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowArchiveModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ScrollFadeViewport
              variant="compact"
              wrapperClassName="relative flex-1 min-h-0 flex flex-col"
              className="p-4 overflow-y-auto space-y-3 text-xs flex-1"
            >
              {archivedSessions.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <Clock className="w-8 h-8 mx-auto mb-2 opacity-50 text-indigo-400" />
                  <p className="font-medium text-slate-300">No Archived Sessions Yet</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Previous conversations will appear here when cleared.
                  </p>
                </div>
              ) : (
                archivedSessions.map((s, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-indigo-400" />
                        Session {idx + 1} · {s.displayTime || new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {s.turnCount || (s.messages ? s.messages.length : 0)} turns
                      </span>
                    </div>
                    {s.lastSnippet && (
                      <p className="text-[11px] text-slate-400 italic line-clamp-2">
                        "{s.lastSnippet}..."
                      </p>
                    )}
                    {onRestoreArchive && s.messages && (
                      <div className="pt-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            onRestoreArchive(s.messages);
                            setShowArchiveModal(false);
                          }}
                          className="flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-medium transition-colors"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Restore session</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </ScrollFadeViewport>
          </div>
        </div>
      )}

      {/* Interactive In-App PDF Document Viewer Modal */}
      {previewPdfModal && (
        <PdfDocumentSheetModal
          pdf={previewPdfModal}
          onClose={() => setPreviewPdfModal(null)}
        />
      )}
    </>
  );
};
