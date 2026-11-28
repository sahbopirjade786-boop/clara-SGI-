import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Mic, 
  Sparkles, 
  Image as ImageIcon, 
  Camera,
  X, 
  Zap, 
  Heart, 
  TrendingUp, 
  Radio, 
  ShieldCheck,
  AlertCircle,
  Trash2,
  Square,
  Paperclip,
  FileText,
  Plus,
  Brain,
  SlidersHorizontal
} from 'lucide-react';
import { VoiceState, voiceEngine } from '../services/voiceService';
import { processAndOptimizeImage } from '../utils/imageOptimizer';
import { MediaPermissionGuideModal } from './MediaPermissionGuideModal';
import { AudioVoiceNoteData, DocumentAttachmentData, LanguageCode, UserProfile } from '../types/clara';

export interface ImageAttachmentData {
  base64: string;
  mimeType: string;
  fileName?: string;
  previewUrl?: string;
}

interface InputConsoleProps {
  onSendMessage: (
    text: string, 
    image?: ImageAttachmentData, 
    images?: ImageAttachmentData[],
    voiceNote?: AudioVoiceNoteData,
    documentAttachment?: DocumentAttachmentData
  ) => void;
  voiceState: VoiceState;
  onToggleVoice: () => void;
  onSimulateWakeWord: (prompt?: string) => void;
  isGenerating: boolean;
  predictMode: boolean;
  setPredictMode: (val: boolean) => void;
  empathyMode: boolean;
  setEmpathyMode: (val: boolean) => void;
  optimizeMode: boolean;
  setOptimizeMode: (val: boolean) => void;
  liveMode: boolean;
  setLiveMode: (val: boolean) => void;
  zacoBoostMode?: boolean;
  setZacoBoostMode?: (val: boolean) => void;
  language?: LanguageCode;
  reasoningEngine?: 'duo' | 'hybrid' | 'gemini' | 'chatgpt';
  setReasoningEngine?: (engine: 'duo' | 'hybrid' | 'gemini' | 'chatgpt') => void;
  onCancelGenerating?: () => void;
  currentUser?: UserProfile;
  onOpenProfileModal?: () => void;
  onToggleSendWithPhoto?: () => void;
  draftPrompt?: { id: number; text: string; label?: string } | null;
  onClearDraftPrompt?: () => void;
}

export const InputConsole: React.FC<InputConsoleProps> = ({
  onSendMessage,
  voiceState,
  onToggleVoice,
  onSimulateWakeWord,
  isGenerating,
  predictMode,
  setPredictMode,
  empathyMode,
  setEmpathyMode,
  optimizeMode,
  setOptimizeMode,
  liveMode,
  setLiveMode,
  zacoBoostMode = true,
  setZacoBoostMode,
  language = 'en',
  reasoningEngine = 'duo',
  setReasoningEngine,
  onCancelGenerating,
  currentUser,
  onOpenProfileModal,
  onToggleSendWithPhoto,
  draftPrompt,
  onClearDraftPrompt,
}) => {
  const [text, setText] = useState('');
  const [stagedDraftLabel, setStagedDraftLabel] = useState<string | null>(null);
  const [stagedImages, setStagedImages] = useState<ImageAttachmentData[]>([]);
  const [stagedDocument, setStagedDocument] = useState<DocumentAttachmentData | null>(null);
  const stagedImage = stagedImages[0] || null;
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [autoAnalyze, setAutoAnalyze] = useState(true);
  const [isPermissionGuideOpen, setIsPermissionGuideOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showModesDrawer, setShowModesDrawer] = useState(false);
  const [isPlusMenuOpen, setIsPlusMenuOpen] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const plusMenuRef = useRef<HTMLDivElement | null>(null);

  // WhatsApp Voice Note Recording State
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [recordingTranscription, setRecordingTranscription] = useState('');
  const [isHoldMode, setIsHoldMode] = useState(false);
  const [liveWaveLevels, setLiveWaveLevels] = useState<number[]>(() => new Array(16).fill(20));
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<any>(null);
  const speechRecognitionRef = useRef<any>(null);
  const recordingStartTimeRef = useRef<number>(0);
  const holdStartTimestampRef = useRef<number>(0);
  const isCancelledRef = useRef<boolean>(false);
  const isRecordingActiveRef = useRef<boolean>(false);
  const pointerReleasedEarlyRef = useRef<boolean>(false);
  const recordingTranscriptionRef = useRef<string>('');
  const audioCtxRef = useRef<AudioContext | null>(null);
  const pcmProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const pcmBuffersRef = useRef<Float32Array[]>([]);
  const pcmSampleRateRef = useRef<number>(16000);
  const analyserRafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!draftPrompt?.text) return;
    setText(draftPrompt.text);
    setStagedDraftLabel(draftPrompt.label || 'Starter Draft');
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.style.height = 'auto';
        el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
        el.setSelectionRange(draftPrompt.text.length, draftPrompt.text.length);
      }
    });
  }, [draftPrompt?.id]);

  useEffect(() => {
    if (!isPlusMenuOpen) return;
    const handlePointerDownOutside = (event: MouseEvent | TouchEvent) => {
      if (plusMenuRef.current && !plusMenuRef.current.contains(event.target as Node)) {
        setIsPlusMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsPlusMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDownOutside);
    document.addEventListener('touchstart', handlePointerDownOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handlePointerDownOutside);
      document.removeEventListener('touchstart', handlePointerDownOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isPlusMenuOpen]);

  useEffect(() => {
    return () => {
      clearInterval(recordingTimerRef.current);
      if (analyserRafRef.current !== null) cancelAnimationFrame(analyserRafRef.current);
      if (speechRecognitionRef.current) {
        try { speechRecognitionRef.current.stop(); } catch (e) {}
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try { mediaRecorderRef.current.stop(); } catch (e) {}
      }
      if (pcmProcessorRef.current) {
        try { pcmProcessorRef.current.disconnect(); } catch (e) {}
      }
      if (audioCtxRef.current) {
        try { audioCtxRef.current.close(); } catch (e) {}
      }
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleImageFiles = async (files: File[]) => {
    if (!files || files.length === 0) return;
    setIsProcessingImage(true);
    setUploadError(null);

    const availableSlots = 5 - stagedImages.length;
    if (availableSlots <= 0) {
      setUploadError('Maximum of 5 photos can be uploaded simultaneously.');
      setIsProcessingImage(false);
      return;
    }

    const filesToProcess = files.slice(0, availableSlots);
    const optimizedBatch: ImageAttachmentData[] = [];

    try {
      for (const file of filesToProcess) {
        const optimized = await processAndOptimizeImage(file);
        optimizedBatch.push({
          base64: optimized.base64,
          mimeType: optimized.mimeType,
          fileName: optimized.fileName,
          previewUrl: optimized.previewUrl,
        });
      }

      const updatedImages = [...stagedImages, ...optimizedBatch];

      if (autoAnalyze) {
        // Instant multi-image analysis without friction
        const defaultPrompt = updatedImages.length > 1
          ? `Please analyze these ${updatedImages.length} uploaded photos in complete detail: cross-image comparison, OCR text transcription, entity detection, and proactive insights.`
          : 'Please analyze this photo in complete detail: OCR text transcription, objects & UI layout analysis, and proactive insights.';

        onSendMessage(
          text.trim() || defaultPrompt,
          updatedImages[0],
          updatedImages
        );
        setText('');
        setStagedImages([]);
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto';
        }
      } else {
        setStagedImages(updatedImages);
      }
    } catch (err: any) {
      console.error('Image upload / permission error:', err);
      const msg = err.message || 'Gallery ya camera access me permission error aaya.';
      setUploadError(msg);
      setIsPermissionGuideOpen(true);
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const files = Array.from(e.target.files || []);
      if (files.length > 0) {
        handleImageFiles(files);
      }
    } catch (err: any) {
      setUploadError(err.message || 'Storage permission denied');
      setIsPermissionGuideOpen(true);
    }
    // reset input value so re-selecting the same file works
    e.target.value = '';
  };

  const handleCameraInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = e.target.files?.[0];
      if (file) {
        handleImageFiles([file]);
      }
    } catch (err: any) {
      setUploadError(err.message || 'Camera permission denied');
      setIsPermissionGuideOpen(true);
    }
    e.target.value = '';
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const pastedFiles: File[] = [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          pastedFiles.push(file);
          if (pastedFiles.length >= 5) break;
        }
      }
    }
    if (pastedFiles.length > 0) {
      e.preventDefault();
      handleImageFiles(pastedFiles);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles: File[] = [];
    for (let i = 0; i < e.dataTransfer.files.length; i++) {
      const file = e.dataTransfer.files[i];
      if (file && (file.type.startsWith('image/') || file.name.match(/\.(png|jpe?g|webp|svg)$/i))) {
        droppedFiles.push(file);
        if (droppedFiles.length >= 5) break;
      }
    }
    if (droppedFiles.length > 0) {
      handleImageFiles(droppedFiles);
    }
  };

  const removeStagedImage = (indexToRemove: number) => {
    setStagedImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleDocumentInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setUploadError('Document file must be 15 MB or smaller.');
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = String(reader.result || '');
      const base64 = resultStr.includes(',') ? resultStr.split(',')[1] : resultStr;
      setStagedDocument({
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        base64,
        sizeBytes: file.size,
      });
    };
    reader.onerror = () => {
      setUploadError('Could not read the selected document file.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    voiceEngine.unlockAudio();
    const trimmed = text.trim();
    if (!trimmed && stagedImages.length === 0 && !stagedDocument) return;
    
    onSendMessage(
      trimmed, 
      stagedImages[0] || undefined,
      stagedImages.length > 0 ? stagedImages : undefined,
      undefined,
      stagedDocument || undefined
    );
    setText('');
    setStagedDraftLabel(null);
    onClearDraftPrompt?.();
    setStagedImages([]);
    setStagedDocument(null);
    setUploadError(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      voiceEngine.unlockAudio();
      handleSubmit();
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    voiceEngine.unlockAudio();
    onSendMessage(prompt);
  };

  const cleanupAudioCaptureNodes = () => {
    clearInterval(recordingTimerRef.current);
    if (analyserRafRef.current !== null) {
      cancelAnimationFrame(analyserRafRef.current);
      analyserRafRef.current = null;
    }
    if (speechRecognitionRef.current) {
      try { speechRecognitionRef.current.stop(); } catch (e) {}
      speechRecognitionRef.current = null;
    }
    if (pcmProcessorRef.current) {
      try { pcmProcessorRef.current.disconnect(); } catch (e) {}
      pcmProcessorRef.current = null;
    }
    if (audioCtxRef.current) {
      try { audioCtxRef.current.close(); } catch (e) {}
      audioCtxRef.current = null;
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((track) => track.stop());
      audioStreamRef.current = null;
    }
  };

  const encodePcmToWavBlob = (chunks: Float32Array[], sourceSampleRate: number): Blob | null => {
    if (!chunks || chunks.length === 0) return null;
    const totalLength = chunks.reduce((acc, c) => acc + c.length, 0);
    if (totalLength < 256) return null;

    // Downsample to 16kHz mono for compact, crystal-clear speech transmission
    const targetRate = sourceSampleRate > 16000 ? 16000 : sourceSampleRate;
    const ratio = sourceSampleRate / targetRate;
    const merged = new Float32Array(totalLength);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.length;
    }

    const outLength = Math.max(1, Math.floor(merged.length / ratio));
    const buffer = new ArrayBuffer(44 + outLength * 2);
    const view = new DataView(buffer);

    const writeStr = (pos: number, s: string) => {
      for (let i = 0; i < s.length; i++) view.setUint8(pos + i, s.charCodeAt(i));
    };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + outLength * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, targetRate, true);
    view.setUint32(28, targetRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, outLength * 2, true);

    let writePos = 44;
    for (let i = 0; i < outLength; i++) {
      const sampleIdx = Math.min(merged.length - 1, Math.floor(i * ratio));
      const clamped = Math.max(-1, Math.min(1, merged[sampleIdx]));
      view.setInt16(writePos, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
      writePos += 2;
    }

    return new Blob([buffer], { type: 'audio/wav' });
  };

  const startVoiceRecording = async (fromHold = false) => {
    if (isRecordingActiveRef.current || isGenerating) return;
    voiceEngine.unlockAudio();
    isCancelledRef.current = false;
    isRecordingActiveRef.current = true;
    setUploadError(null);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Your browser does not support audio recording. Please ensure microphone permissions are enabled.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
      });

      if (isCancelledRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        isRecordingActiveRef.current = false;
        return;
      }

      audioStreamRef.current = stream;
      pcmBuffersRef.current = [];
      recordingTranscriptionRef.current = '';

      // Parallel raw AudioContext PCM + live frequency waveform capture (guarantees real raw audio even if MediaRecorder stalls)
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          if (ctx.state === 'suspended') {
            await ctx.resume().catch(() => {});
          }
          audioCtxRef.current = ctx;
          pcmSampleRateRef.current = ctx.sampleRate || 44100;

          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);

          const freqBins = new Uint8Array(analyser.frequencyBinCount);
          const tickBars = () => {
            if (!isRecordingActiveRef.current) return;
            analyser.getByteFrequencyData(freqBins);
            const nextBars: number[] = [];
            for (let i = 0; i < 16; i++) {
              const rawVal = freqBins[i] || 0;
              nextBars.push(Math.max(16, Math.min(100, Math.round((rawVal / 255) * 100))));
            }
            setLiveWaveLevels(nextBars);
            analyserRafRef.current = requestAnimationFrame(tickBars);
          };
          analyserRafRef.current = requestAnimationFrame(tickBars);

          if (typeof ctx.createScriptProcessor === 'function') {
            const processor = ctx.createScriptProcessor(4096, 1, 1);
            processor.onaudioprocess = (ev) => {
              if (!isRecordingActiveRef.current || isCancelledRef.current) return;
              const channelData = ev.inputBuffer.getChannelData(0);
              if (channelData && channelData.length > 0) {
                pcmBuffersRef.current.push(new Float32Array(channelData));
              }
            };
            source.connect(processor);
            // Connect to silent destination gain(0) so ScriptProcessor fires reliably without feedback
            const silentGain = ctx.createGain();
            silentGain.gain.value = 0;
            processor.connect(silentGain);
            silentGain.connect(ctx.destination);
            pcmProcessorRef.current = processor;
          }
        }
      } catch {
        // Non-fatal: MediaRecorder still captures primary stream
      }

      // Determine supported MIME type across mobile & desktop browsers
      let mimeType = 'audio/webm;codecs=opus';
      if (typeof MediaRecorder !== 'undefined') {
        if (!MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
          if (MediaRecorder.isTypeSupported('audio/webm')) mimeType = 'audio/webm';
          else if (MediaRecorder.isTypeSupported('audio/mp4')) mimeType = 'audio/mp4';
          else if (MediaRecorder.isTypeSupported('audio/aac')) mimeType = 'audio/aac';
          else if (MediaRecorder.isTypeSupported('audio/ogg')) mimeType = 'audio/ogg';
          else mimeType = '';
        }

        const mediaRecorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.start(200);
      }

      setIsVoiceRecording(true);
      setIsHoldMode(fromHold && !pointerReleasedEarlyRef.current);
      setRecordingDuration(0);
      setRecordingTranscription('');
      recordingStartTimeRef.current = Date.now();

      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - recordingStartTimeRef.current) / 1000);
        setRecordingDuration(elapsed);
      }, 400);

      // Live SpeechRecognition hint ONLY (never replaces raw audio stream)
      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRec) {
        try {
          const rec = new SpeechRec();
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = language === 'hi' || language === 'hinglish' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';
          rec.onresult = (ev: any) => {
            let fullText = '';
            for (let i = 0; i < ev.results.length; i++) {
              fullText += ev.results[i][0].transcript;
            }
            if (fullText.trim()) {
              const trimmed = fullText.trim();
              recordingTranscriptionRef.current = trimmed;
              setRecordingTranscription(trimmed);
            }
          };
          rec.onerror = () => {};
          rec.start();
          speechRecognitionRef.current = rec;
        } catch {
          // Optional browser SpeechRecognition preview unavailable; raw audio stream handles server transcription
        }
      }
    } catch (err: any) {
      console.warn('Voice recording error:', err);
      isRecordingActiveRef.current = false;
      cleanupAudioCaptureNodes();
      setUploadError(err.message || 'Microphone access denied. Please allow microphone in settings.');
      setIsPermissionGuideOpen(true);
    }
  };

  const finalizeAndDispatchAudio = (finalBlob: Blob | null, duration: number, capturedTranscript: string) => {
    cleanupAudioCaptureNodes();
    isRecordingActiveRef.current = false;

    if (!finalBlob || finalBlob.size < 64) {
      setIsVoiceRecording(false);
      setIsHoldMode(false);
      setRecordingDuration(0);
      setRecordingTranscription('');
      setUploadError('No audio was captured from your microphone. Please check your mic input and try again.');
      return;
    }

    const cleanMime = (finalBlob.type || 'audio/webm').split(';')[0].trim() || 'audio/webm';
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Audio = String(reader.result || '');
      const blobUrl = URL.createObjectURL(finalBlob);

      const voiceNoteData: AudioVoiceNoteData = {
        audioBlobUrl: blobUrl,
        base64: base64Audio,
        mimeType: cleanMime,
        durationSeconds: duration,
        transcription: capturedTranscript || undefined,
      };

      onSendMessage(
        text.trim(),
        stagedImages[0] || undefined,
        stagedImages.length > 0 ? stagedImages : undefined,
        voiceNoteData
      );

      setText('');
      setStagedImages([]);
      setIsVoiceRecording(false);
      setIsHoldMode(false);
      setRecordingDuration(0);
      setRecordingTranscription('');
      recordingTranscriptionRef.current = '';
      pcmBuffersRef.current = [];
      audioChunksRef.current = [];
    };
    reader.onerror = () => {
      setIsVoiceRecording(false);
      setIsHoldMode(false);
      setUploadError('Failed to encode recorded audio stream. Please try again.');
    };
    reader.readAsDataURL(finalBlob);
  };

  const stopAndSendVoiceRecording = () => {
    if (!isRecordingActiveRef.current) return;

    const duration = Math.max(1, Math.floor((Date.now() - recordingStartTimeRef.current) / 1000));
    const capturedTranscript = (recordingTranscriptionRef.current || recordingTranscription || '').trim();
    const recorder = mediaRecorderRef.current;

    if (!recorder || recorder.state === 'inactive') {
      const wavBlob = encodePcmToWavBlob(pcmBuffersRef.current, pcmSampleRateRef.current);
      finalizeAndDispatchAudio(wavBlob, duration, capturedTranscript);
      return;
    }

    recorder.onstop = () => {
      if (isCancelledRef.current) {
        cleanupAudioCaptureNodes();
        isRecordingActiveRef.current = false;
        audioChunksRef.current = [];
        pcmBuffersRef.current = [];
        return;
      }

      const rawMime = (recorder.mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';
      const mrBlob = audioChunksRef.current.length > 0
        ? new Blob(audioChunksRef.current, { type: rawMime })
        : null;

      // Prefer genuine WAV from PCM backup if MediaRecorder produced an unusable tiny/empty blob
      const wavFallback = (!mrBlob || mrBlob.size < 400)
        ? encodePcmToWavBlob(pcmBuffersRef.current, pcmSampleRateRef.current)
        : null;

      const finalBlob = (mrBlob && mrBlob.size >= 400) ? mrBlob : wavFallback;
      finalizeAndDispatchAudio(finalBlob, duration, capturedTranscript);
    };

    try {
      if (recorder.state === 'recording') {
        try { recorder.requestData(); } catch {}
      }
      recorder.stop();
    } catch {
      const wavBlob = encodePcmToWavBlob(pcmBuffersRef.current, pcmSampleRateRef.current);
      finalizeAndDispatchAudio(wavBlob, duration, capturedTranscript);
    }
  };

  const cancelVoiceRecording = () => {
    isCancelledRef.current = true;
    isRecordingActiveRef.current = false;
    pointerReleasedEarlyRef.current = false;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try { mediaRecorderRef.current.stop(); } catch (e) {}
    }
    cleanupAudioCaptureNodes();
    audioChunksRef.current = [];
    pcmBuffersRef.current = [];
    recordingTranscriptionRef.current = '';
    setIsVoiceRecording(false);
    setIsHoldMode(false);
    setRecordingDuration(0);
    setRecordingTranscription('');
  };

  const formatRecordingTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Unified Pointer Event handlers (prevents touch/mouse double-fires & resolves async getUserMedia race)
  const handleVoicePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    if (isRecordingActiveRef.current) {
      stopAndSendVoiceRecording();
      return;
    }
    pointerReleasedEarlyRef.current = false;
    holdStartTimestampRef.current = Date.now();
    startVoiceRecording(true);
  };

  const handleVoicePointerUp = (e: React.PointerEvent) => {
    e.preventDefault();
    if (!isRecordingActiveRef.current) {
      pointerReleasedEarlyRef.current = true;
      return;
    }
    const holdDuration = Date.now() - holdStartTimestampRef.current;
    if (holdDuration < 600) {
      // Tap mode: keep recording until user taps Send or Discard
      pointerReleasedEarlyRef.current = true;
      setIsHoldMode(false);
    } else {
      // Hold mode: Releasing finishes and sends the voice note immediately
      stopAndSendVoiceRecording();
    }
  };

  const handleVoicePointerCancel = () => {
    if (isRecordingActiveRef.current && isHoldMode) {
      stopAndSendVoiceRecording();
    }
  };

  return (
    <div 
      className={`border-t border-slate-800/80 bg-slate-950/95 backdrop-blur-md p-3 md:p-4 transition-colors ${
        isDragging ? 'bg-indigo-950/40 border-cyan-400' : ''
      }`}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <div className="max-w-4xl mx-auto space-y-2.5">
        {/* Collapsible Superpowers & Quick Prompts Drawer (automatic by command by default) */}
        {showModesDrawer && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
          <span className="font-semibold text-slate-400 flex items-center gap-1 shrink-0 mr-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Superpowers:
          </span>

          {/* ClaraPredict Toggle */}
          <button
            type="button"
            onClick={() => setPredictMode(!predictMode)}
            title="ClaraPredict: Proactively forecast future trends and user needs"
            className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all ${
              predictMode 
                ? 'bg-amber-950 border border-amber-400 text-amber-200 font-semibold shadow-[0_0_12px_rgba(245,158,11,0.6)]'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-amber-700/60 hover:shadow-[0_0_8px_rgba(245,158,11,0.25)]'
            }`}
          >
            <TrendingUp className="w-3 h-3 text-amber-400" />
            <span>ClaraPredict {predictMode ? 'ON' : ''}</span>
          </button>

          {/* ClaraEmpathy Toggle */}
          <button
            type="button"
            onClick={() => setEmpathyMode(!empathyMode)}
            title="ClaraEmpathy: Emotional intelligence, tone sensitivity & uplifting motivation"
            className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all ${
              empathyMode 
                ? 'bg-rose-950 border border-rose-400 text-rose-200 font-semibold shadow-[0_0_12px_rgba(244,63,94,0.6)]'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-rose-700/60 hover:shadow-[0_0_8px_rgba(244,63,94,0.25)]'
            }`}
          >
            <Heart className="w-3 h-3 text-rose-400" />
            <span>ClaraEmpathy {empathyMode ? 'ON' : ''}</span>
          </button>

          {/* ClaraOptimize Toggle */}
          <button
            type="button"
            onClick={() => setOptimizeMode(!optimizeMode)}
            title="ClaraOptimize: Fast, point-to-point, zero-filler efficiency engine"
            className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all ${
              optimizeMode 
                ? 'bg-emerald-950 border border-emerald-400 text-emerald-200 font-semibold shadow-[0_0_12px_rgba(16,185,129,0.6)]'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-emerald-700/60 hover:shadow-[0_0_8px_rgba(16,185,129,0.25)]'
            }`}
          >
            <Zap className="w-3 h-3 text-emerald-400" />
            <span>ClaraOptimize {optimizeMode ? 'ON' : ''}</span>
          </button>

          {/* Live Mode Toggle */}
          <button
            type="button"
            onClick={() => setLiveMode(!liveMode)}
            title="Live Mode: Real-time dynamic continuity & persistent multi-turn history memory"
            className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all ${
              liveMode 
                ? 'bg-cyan-950 border border-cyan-400 text-cyan-200 font-semibold shadow-[0_0_12px_rgba(6,182,212,0.6)]'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-cyan-700/60 hover:shadow-[0_0_8px_rgba(6,182,212,0.25)]'
            }`}
          >
            <Radio className={`w-3 h-3 ${liveMode ? 'text-cyan-400 animate-pulse' : 'text-slate-400'}`} />
            <span>Live Mode {liveMode ? '🟢 Active' : 'Off'}</span>
          </button>

          {/* Function #45: Zaco Boost Adaptive Mode Toggle */}
          {setZacoBoostMode && (
            <button
              type="button"
              onClick={() => setZacoBoostMode(!zacoBoostMode)}
              title="Function #45 Zaco Boost: Evaluates size, complexity & importance -> light/concise for routine queries, deep/sharp execution for complex tasks, and reuses prior context."
              className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all ${
                zacoBoostMode
                  ? 'bg-violet-950 border border-violet-400 text-violet-200 font-semibold shadow-[0_0_12px_rgba(139,92,246,0.55)]'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-violet-700/60'
              }`}
            >
              <Sparkles className={`w-3 h-3 ${zacoBoostMode ? 'text-violet-300' : 'text-slate-500'}`} />
              <span>Zaco Boost {zacoBoostMode ? 'ON' : 'OFF'}</span>
            </button>
          )}

          {/* Dual Free AI Models Engine Selector Pill (Gemini Free API + OpenAI ChatGPT Free API) */}
          <div className="shrink-0 flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-[11px]">
            <span className="text-[10px] text-slate-500 font-mono px-1.5 hidden sm:inline">Engine:</span>
            <button
              type="button"
              onClick={() => setReasoningEngine?.('duo')}
              className={`px-2 py-0.5 rounded-md font-medium transition-all ${
                reasoningEngine === 'duo' || reasoningEngine === 'hybrid'
                  ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-sm font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Duo API: Runs Google Gemini Free API + OpenAI ChatGPT Free API in parallel with consensus arbitration"
            >
              ⚡ Duo API (Consensus)
            </button>
            <button
              type="button"
              onClick={() => setReasoningEngine?.('gemini')}
              className={`px-2 py-0.5 rounded-md font-medium transition-all ${
                reasoningEngine === 'gemini'
                  ? 'bg-blue-600 text-white shadow-sm font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Google Gemini (Official Free Tier API with Multimodal Vision & Audio)"
            >
              🔵 Gemini Free
            </button>
            <button
              type="button"
              onClick={() => setReasoningEngine?.('chatgpt')}
              className={`px-2 py-0.5 rounded-md font-medium transition-all ${
                reasoningEngine === 'chatgpt'
                  ? 'bg-emerald-600 text-white shadow-sm font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="OpenAI ChatGPT (Free API Gateway & Zero-Key Endpoint)"
            >
              🟢 ChatGPT Free
            </button>
          </div>

          <span className="text-slate-700 shrink-0">|</span>

          {/* Quick Prompts */}
          <button
            type="button"
            onClick={() => {
              setText('Generate an image of a futuristic quantum neural datacenter with holographic visual streams and cyan glowing cores');
              if (textareaRef.current) textareaRef.current.focus();
            }}
            className="shrink-0 px-2.5 py-1 rounded-md bg-gradient-to-r from-indigo-900/80 to-purple-900/80 hover:from-indigo-800 hover:to-purple-800 text-indigo-200 border border-indigo-500 text-[11px] font-semibold transition-all flex items-center gap-1 shadow-[0_0_10px_rgba(99,102,241,0.35)] hover:shadow-[0_0_16px_rgba(99,102,241,0.6)]"
          >
            🎨 Imagen 3 Art
          </button>
          <button
            type="button"
            onClick={() => {
              setText('Please compile a comprehensive study guide and technical notes on Artificial Intelligence & Neural Networks as a professional PDF document');
              if (textareaRef.current) textareaRef.current.focus();
            }}
            className="shrink-0 px-2.5 py-1 rounded-md bg-gradient-to-r from-rose-950/90 to-indigo-950/90 hover:from-rose-900 hover:to-indigo-900 text-rose-200 border border-rose-500 text-[11px] font-semibold transition-all flex items-center gap-1 shadow-[0_0_10px_rgba(244,63,94,0.35)] hover:shadow-[0_0_16px_rgba(244,63,94,0.6)]"
            title="Generate and export notes or documents as a downloadable PDF using Python ReportLab & FPDF2"
          >
            📄 Export as PDF
          </button>
          <button
            type="button"
            onClick={() => handleQuickPrompt('ClaraPredict: Proactively forecast my upcoming goals and workflow bottlenecks for this week')}
            className="shrink-0 px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 hover:text-slate-200 border border-slate-800 text-[11px] transition-colors"
          >
            🔮 Forecast Week
          </button>
          <button
            type="button"
            onClick={() => handleQuickPrompt('ClaraEmpathy: I am feeling overwhelmed with deadlines and need both strong motivation and a structured plan')}
            className="shrink-0 px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 hover:text-slate-200 border border-slate-800 text-[11px] transition-colors"
          >
            💜 Motivation & Plan
          </button>
          <button
            type="button"
            onClick={() => handleQuickPrompt('ClaraOptimize: Give me a direct point-to-point breakdown of our 10 Master modules with zero fluff')}
            className="shrink-0 px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 hover:text-slate-200 border border-slate-800 text-[11px] transition-colors"
          >
            ⚡ Point-to-Point
          </button>
          <button
            type="button"
            onClick={() => handleQuickPrompt('What is the Gaming Function and what are the gaming links?')}
            className="shrink-0 px-2 py-1 rounded-md bg-indigo-950/70 hover:bg-indigo-900 hover:text-white border border-indigo-800/80 text-[11px] text-indigo-300 transition-colors"
          >
            🎮 Gaming Links
          </button>
          <button
            type="button"
            onClick={() => handleQuickPrompt('Explain PyTorch autograd, weights, biases, ReLU activation, loss functions, and backpropagation computational graphs with runnable code.')}
            className="shrink-0 px-2 py-1 rounded-md bg-emerald-950/70 hover:bg-emerald-900 hover:text-white border border-emerald-800/80 text-[11px] text-emerald-300 transition-colors"
          >
            🧠 PyTorch & Backprop
          </button>
          <button
            type="button"
            onClick={() => handleQuickPrompt('Detail LoRA and QLoRA fine-tuning: rank r, alpha scaling, 4-bit NormalFloat NF4, double quantization, and bitsandbytes implementation.')}
            className="shrink-0 px-2 py-1 rounded-md bg-purple-950/70 hover:bg-purple-900 hover:text-white border border-purple-800/80 text-[11px] text-purple-300 transition-colors"
          >
            ⚡ LoRA & QLoRA
          </button>
          <button
            type="button"
            onClick={() => handleQuickPrompt('How do I budget VRAM for an 8B model with KV cache sizing and run it locally on CPU, GPU, or RAM via llama.cpp or Ollama?')}
            className="shrink-0 px-2 py-1 rounded-md bg-cyan-950/70 hover:bg-cyan-900 hover:text-white border border-cyan-800/80 text-[11px] text-cyan-300 transition-colors"
          >
            📊 VRAM & Local RAM
          </button>
          <button
            type="button"
            onClick={() => handleQuickPrompt('Explain Transformer architecture, Scaled Dot-Product Attention, Multi-Head Attention, RoPE rotary embeddings, and tokenization.')}
            className="shrink-0 px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 hover:text-white border border-slate-800 text-[11px] text-slate-300 transition-colors"
          >
            📐 Transformer MHA
          </button>
          {/* Auto-Analyze On Upload Toggle */}
          <button
            type="button"
            onClick={() => setAutoAnalyze((prev) => !prev)}
            title="Auto-analyze photos immediately upon upload"
            className={`shrink-0 flex items-center gap-1 px-2 py-1 rounded-md text-[11px] border transition-all ${
              autoAnalyze
                ? 'bg-emerald-950/80 border-emerald-600/70 text-emerald-300 font-medium'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            <Zap className={`w-3.5 h-3.5 ${autoAnalyze ? 'text-emerald-400 fill-emerald-400/30' : 'text-slate-500'}`} />
            <span>Auto-Analyze: {autoAnalyze ? 'ON' : 'OFF'}</span>
          </button>

          {/* Permission / Upload Help Button */}
          <button
            type="button"
            onClick={() => setIsPermissionGuideOpen(true)}
            title="Photo / Camera Permission Guide (Android, iOS & Desktop)"
            className="shrink-0 flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-[11px] transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span>Permissions Help</span>
          </button>
        </div>
        )}

        {/* Upload Error Alert with Direct Step-by-Step Guide Trigger */}
        {uploadError && (
          <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-rose-950/70 border border-rose-800 text-rose-200 text-xs animate-shake">
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span className="truncate">{uploadError}</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsPermissionGuideOpen(true)}
                className="px-2 py-1 rounded bg-rose-900 hover:bg-rose-800 text-rose-100 font-semibold text-[11px] transition-colors"
              >
                Allow Permission Guide →
              </button>
              <button
                type="button"
                onClick={() => setUploadError(null)}
                className="p-1 text-rose-300 hover:text-white"
                title="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Staged Starter Draft Indicator (Never auto-sent without explicit user Send) */}
        {stagedDraftLabel && text.trim() && (
          <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-cyan-950/50 border border-cyan-500/40 text-xs text-cyan-200">
            <span>
              <strong>{stagedDraftLabel}</strong> mode selected — edit this draft or press <strong>Send</strong> when ready.
            </span>
            <button
              type="button"
              onClick={() => {
                setText('');
                setStagedDraftLabel(null);
                onClearDraftPrompt?.();
                if (textareaRef.current) textareaRef.current.style.height = 'auto';
              }}
              className="text-cyan-300 hover:text-white px-1.5 py-0.5 rounded transition-colors shrink-0"
              title="Clear draft"
            >
              Clear
            </button>
          </div>
        )}

        {/* Staged Images Multi-Photo Gallery (Up to 5 Photos) */}
        {stagedImages.length > 0 && (
          <div className="bg-slate-900 border border-indigo-700/60 rounded-xl p-3 shadow-md space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-indigo-300">
                  📷 {stagedImages.length}/5 Photos Staged for Vision Analysis
                </span>
                <span className="text-[10px] text-slate-400">
                  (Simultaneous multi-image OCR & reasoning active)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSubmit()}
                  className="flex items-center gap-1 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-sm transition-all"
                  title="Analyze all photos now"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Analyze {stagedImages.length > 1 ? `All ${stagedImages.length} Photos` : 'Now'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setStagedImages([]); setUploadError(null); }}
                  className="p-1 text-slate-400 hover:text-rose-400 transition-colors"
                  title="Clear all photos"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Thumbnail Row */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {stagedImages.map((img, idx) => (
                <div key={idx} className="relative group shrink-0 rounded-lg overflow-hidden border border-slate-700 bg-slate-950 w-20 h-20 shadow-sm">
                  <img
                    src={img.previewUrl || img.base64}
                    alt={img.fileName || `Photo ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                    <button
                      type="button"
                      onClick={() => removeStagedImage(idx)}
                      className="p-1 rounded-full bg-rose-600 text-white hover:bg-rose-500 shadow"
                      title="Remove this photo"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="absolute bottom-1 right-1 px-1 py-0.2 rounded bg-slate-950/80 text-[9px] font-mono text-indigo-300">
                    #{idx + 1}
                  </span>
                </div>
              ))}

              {stagedImages.length < 5 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Add more photos (up to 5 total)"
                  className="w-20 h-20 shrink-0 rounded-lg border-2 border-dashed border-slate-700 hover:border-indigo-500 bg-slate-950/50 hover:bg-slate-900 flex flex-col items-center justify-center text-slate-400 hover:text-indigo-300 transition-all text-center p-1"
                >
                  <ImageIcon className="w-4 h-4 mb-0.5" />
                  <span className="text-[10px] font-semibold leading-tight">+ Add Photo</span>
                  <span className="text-[9px] text-slate-500">({5 - stagedImages.length} left)</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Staged Document Attachment Preview (PDF / CSV / Code / TXT — Function #53) */}
        {stagedDocument && (
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-teal-950/60 border border-teal-500/50 text-xs text-teal-100 shadow-sm">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="w-4 h-4 text-teal-300 shrink-0" />
              <span className="font-semibold truncate">{stagedDocument.fileName}</span>
              {stagedDocument.sizeBytes ? (
                <span className="text-[10px] text-teal-300/80 font-mono shrink-0">
                  ({Math.max(1, Math.round(stagedDocument.sizeBytes / 1024))} KB)
                </span>
              ) : null}
              <span className="text-[10px] text-slate-300 hidden sm:inline">
                Ask any question or click Send to analyze
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleSubmit()}
                className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold text-[11px]"
              >
                Analyze
              </button>
              <button
                type="button"
                onClick={() => setStagedDocument(null)}
                className="p-1 text-slate-400 hover:text-rose-300"
                title="Remove document"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Hidden File Inputs (Gallery Multi-Photo, Document/Dataset, Camera Capture) */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileInputChange}
          accept="image/*"
          multiple
          className="hidden"
        />
        <input
          type="file"
          ref={docInputRef}
          onChange={handleDocumentInputChange}
          accept=".pdf,.csv,.txt,.md,.json,.py,.ts,.tsx,.js,.jsx,.html,.sql,.xml,.yaml"
          className="hidden"
        />
        <input
          type="file"
          ref={cameraInputRef}
          onChange={handleCameraInputChange}
          accept="image/*"
          capture="environment"
          className="hidden"
        />

        {/* Clean Single-Row Input Bar: Circular "+" Left Menu + Brain Input Box + Green Mic/Send Right */}
        <form onSubmit={handleSubmit} className="relative flex items-end gap-2.5">
          {isVoiceRecording ? (
            /* WhatsApp-Style Voice Note Recording Bar */
            <div className="flex-1 flex items-center justify-between gap-3 bg-slate-900/90 border border-emerald-500/40 rounded-[26px] px-4 py-2 min-h-[52px] animate-fadeIn w-full">
              {/* Recording Indicator & Elapsed Timer */}
              <div className="flex items-center gap-2 shrink-0">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                </span>
                <span className="font-mono text-xs md:text-sm font-bold text-rose-400 tabular-nums">
                  {formatRecordingTime(recordingDuration)}
                </span>
              </div>

              {/* Live Audio Level Bars & Speech Preview */}
              <div className="flex-1 flex flex-col items-center justify-center min-w-0 px-2">
                <div className="flex items-center gap-[3px] h-5 mb-1">
                  {liveWaveLevels.map((level, i) => (
                    <span
                      key={i}
                      style={{
                        height: `${Math.max(5, Math.min(22, Math.round((level / 100) * 22)))}px`,
                      }}
                      className="w-1 bg-emerald-400 rounded-full transition-[height] duration-75"
                    />
                  ))}
                </div>
                <div className="text-[11px] text-slate-300 truncate max-w-full italic px-1 font-sans">
                  {recordingTranscription ? `"${recordingTranscription}"` : (isHoldMode ? 'Release to send, or click trash to cancel' : 'Recording raw audio... tap Send Note when done')}
                </div>
              </div>

              {/* Discard & Send Controls */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={cancelVoiceRecording}
                  className="w-10 h-10 rounded-full bg-slate-800 hover:bg-rose-950/80 text-slate-400 hover:text-rose-300 border border-slate-700 hover:border-rose-800 transition-colors flex items-center justify-center"
                  title="Discard voice recording"
                  aria-label="Discard voice recording"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={stopAndSendVoiceRecording}
                  className="h-10 px-4 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-600/30 transition-transform active:scale-95"
                  title="Send voice note to Clara"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline font-bold">Send Note</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Single Circular "+" Action Button + Popover Menu (Gallery, Attachment, Camera, Mic/Voice, Modes) */}
              <div ref={plusMenuRef} className="relative shrink-0">
                {isPlusMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Attachment and input options"
                    className="absolute bottom-14 left-0 z-50 w-64 rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl p-1.5 space-y-0.5"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsPlusMenuOpen(false);
                        fileInputRef.current?.click();
                      }}
                      disabled={isProcessingImage}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors disabled:opacity-50"
                    >
                      <ImageIcon className="w-4 h-4 text-indigo-400 shrink-0" />
                      <span>Photo Gallery (up to 5)</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsPlusMenuOpen(false);
                        docInputRef.current?.click();
                      }}
                      disabled={isProcessingImage}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors disabled:opacity-50"
                    >
                      <Paperclip className="w-4 h-4 text-teal-400 shrink-0" />
                      <span>Attach File (PDF, CSV, Code)</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsPlusMenuOpen(false);
                        cameraInputRef.current?.click();
                      }}
                      disabled={isProcessingImage}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors disabled:opacity-50"
                    >
                      <Camera className="w-4 h-4 text-cyan-400 shrink-0" />
                      <span>Take Photo with Camera</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsPlusMenuOpen(false);
                        onToggleVoice();
                      }}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left text-xs font-medium transition-colors ${
                        voiceState === 'listening'
                          ? 'bg-indigo-600/20 text-indigo-200 hover:bg-indigo-600/30'
                          : 'text-slate-200 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Mic className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{voiceState === 'listening' ? 'Stop Speech-to-Text' : 'Continuous Voice Input'}</span>
                      </span>
                      {voiceState === 'listening' && (
                        <span className="text-[10px] font-semibold text-emerald-300">On</span>
                      )}
                    </button>

                    <div className="my-1 border-t border-slate-800" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsPlusMenuOpen(false);
                        onSimulateWakeWord();
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <Radio className="w-4 h-4 text-violet-400 shrink-0" />
                      <span>Trigger &ldquo;Hey Clara&rdquo; Wake</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsPlusMenuOpen(false);
                        setShowModesDrawer((v) => !v);
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <span className="flex items-center gap-3">
                        <SlidersHorizontal className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>{showModesDrawer ? 'Hide Modes & Engine' : 'Superpowers & Engine'}</span>
                      </span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsPlusMenuOpen(false);
                        setIsPermissionGuideOpen(true);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>Media Permissions Help</span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setIsPlusMenuOpen((prev) => !prev)}
                  disabled={isProcessingImage}
                  aria-expanded={isPlusMenuOpen}
                  aria-haspopup="menu"
                  aria-label="Open attachment and voice options"
                  title="Gallery, Files, Camera, Voice & Modes"
                  className={`w-11 h-11 rounded-full flex items-center justify-center border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:opacity-50 ${
                    isPlusMenuOpen
                      ? 'bg-slate-800 border-slate-600 text-white'
                      : voiceState === 'listening'
                      ? 'bg-indigo-600 border-indigo-400 text-white'
                      : 'bg-slate-900 border-slate-700/80 text-slate-200 hover:bg-slate-800 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  <Plus
                    className={`w-5 h-5 transition-transform duration-200 ${
                      isPlusMenuOpen ? 'rotate-45' : ''
                    }`}
                  />
                </button>
              </div>

              {/* Clean Text Box with Clara ZI Brain Logo on Left + "Ask Clara ZI" Placeholder */}
              <div className="flex-1 flex items-center gap-2.5 bg-slate-900/90 border border-slate-800 focus-within:border-indigo-500/70 rounded-[24px] pl-2.5 pr-3.5 py-1 min-h-[44px] transition-colors">
                <div
                  aria-hidden="true"
                  title="Clara ZI"
                  className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-[1.5px] shrink-0 shadow-sm shadow-indigo-500/20"
                >
                  <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center">
                    <Brain className="w-3.5 h-3.5 text-indigo-400" />
                  </div>
                </div>

                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    e.target.style.height = 'auto';
                    e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
                  }}
                  onKeyDown={handleKeyDown}
                  onPaste={handlePaste}
                  placeholder={
                    isProcessingImage
                      ? 'Optimizing photo...'
                      : voiceState === 'listening'
                      ? 'Listening to speech...'
                      : 'Ask Clara ZI'
                  }
                  disabled={isProcessingImage}
                  className="w-full bg-transparent resize-none outline-none py-1.5 text-sm text-slate-100 placeholder:text-slate-500 max-h-[140px] leading-relaxed"
                />
              </div>

              {/* Right Controls: Optional Stop while generating + Green Circular Mic / Send Button */}
              <div className="flex items-center gap-2 shrink-0">
                {isGenerating && onCancelGenerating && (
                  <button
                    type="button"
                    onClick={onCancelGenerating}
                    className="w-11 h-11 rounded-full bg-rose-600/90 text-white hover:bg-rose-500 transition-colors flex items-center justify-center shadow-md shadow-rose-600/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                    title="Stop generating"
                    aria-label="Stop generating"
                  >
                    <Square className="w-4 h-4 fill-current" />
                  </button>
                )}

                {text.trim() || stagedImage || stagedDocument ? (
                  <button
                    type="submit"
                    disabled={isProcessingImage}
                    className="w-11 h-11 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/25 disabled:opacity-40 transition-all flex items-center justify-center active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    title="Send to Clara ZI"
                    aria-label="Send message"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onPointerDown={handleVoicePointerDown}
                    onPointerUp={handleVoicePointerUp}
                    onPointerCancel={handleVoicePointerCancel}
                    title="Hold or tap to record a voice note"
                    aria-label="Record voice note"
                    className="w-11 h-11 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/25 transition-all flex items-center justify-center active:scale-95 touch-none select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    <Mic className="w-5 h-5" />
                  </button>
                )}
              </div>
            </>
          )}
        </form>

        {/* Media Permission Guide Modal */}
        <MediaPermissionGuideModal
          isOpen={isPermissionGuideOpen}
          onClose={() => setIsPermissionGuideOpen(false)}
          errorMessage={uploadError}
          onSelectSampleImage={(sampleBase64, fileName, mimeType) => {
            const imgData = {
              base64: sampleBase64,
              mimeType: mimeType || 'image/png',
              fileName,
              previewUrl: sampleBase64,
            };
            if (autoAnalyze) {
              onSendMessage(
                text.trim() || 'Please analyze this sample image in complete detail with OCR, object recognition, and proactive insights.',
                imgData,
                [imgData]
              );
              setText('');
              setStagedImages([]);
            } else {
              setStagedImages([imgData]);
            }
            setUploadError(null);
          }}
        />

      </div>
    </div>
  );
};
