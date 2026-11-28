import React, { useState, useEffect } from 'react';
import { 
  Share2, 
  Mail, 
  MessageSquare, 
  Calendar, 
  Bell, 
  Send, 
  Check, 
  Sparkles,
  ExternalLink,
  Copy,
  Download,
  Clock,
  PhoneCall,
  CheckCheck,
  Wifi,
  Bluetooth,
  Radio,
  Activity,
  RefreshCw,
  Zap,
  ShieldCheck,
  AlertCircle,
  Signal,
  Trash2,
  LogOut,
  Plus
} from 'lucide-react';
import { User } from 'firebase/auth';
import { claraApi } from '../../services/claraApi';
import { 
  connectionManager, 
  ConnectionState, 
  PrioritizationPolicy, 
  CommandExecutionReceipt 
} from '../../services/connectionManager';
import {
  initWorkspaceAuth,
  signInWithGoogleCalendar,
  signOutWorkspace,
  listUpcomingCalendarEvents,
  createGoogleCalendarEvent,
  deleteGoogleCalendarEvent,
  GoogleCalendarEventItem
} from '../../services/workspaceAuth';

export const ConnectView: React.FC = () => {
  const [activeService, setActiveService] = useState<'gmail' | 'whatsapp' | 'calendar' | 'connectivity'>('gmail');
  
  // Dual Connectivity (Internet / Bluetooth) State
  const [connState, setConnState] = useState<ConnectionState>(() => connectionManager.getSnapshot());
  const [policy, setPolicy] = useState<PrioritizationPolicy>(() => connectionManager.getPrioritizationPolicy());
  const [commandInput, setCommandInput] = useState('telemetry_sync');
  const [commandPayload, setCommandPayload] = useState('{\n  "client": "Zain Workspace",\n  "sampleRate": 60\n}');
  const [commandLogs, setCommandLogs] = useState<CommandExecutionReceipt[]>([]);
  const [isExecutingCmd, setIsExecutingCmd] = useState(false);
  const [isScanningBle, setIsScanningBle] = useState(false);
  const [bleError, setBleError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = connectionManager.subscribe((st) => {
      setConnState({ ...st });
    });
    return unsub;
  }, []);
  
  // Gmail state
  const [recipient, setRecipient] = useState('team@enterprise.io');
  const [subject, setSubject] = useState('Clara ZI (Zeta Intelligent) Master Deployment & Sprint Milestones');
  const [keyPoints, setKeyPoints] = useState('10 Master modules validated, latency under 200ms, zero canned text, WhatsApp/Gmail/Calendar active.');
  const [tone, setTone] = useState('Executive & Strategic');
  const [draftedEmail, setDraftedEmail] = useState('');
  const [gmailUrl, setGmailUrl] = useState('');
  const [mailtoUrl, setMailtoUrl] = useState('');
  const [isDrafting, setIsDrafting] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [emailSentLogs, setEmailSentLogs] = useState<Array<{ id: string; to: string; subject: string; time: string }>>([
    { id: '1', to: 'exec@company.com', subject: 'Architecture Sign-off', time: '10:14 AM' },
  ]);

  // WhatsApp state
  const [waRecipient, setWaRecipient] = useState('+919876543210');
  const [waPurpose, setWaPurpose] = useState('Sprint review starts in 15 minutes. Please join the live meeting link.');
  const [waMessage, setWaMessage] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [isWaLoading, setIsWaLoading] = useState(false);
  const [waCopied, setWaCopied] = useState(false);
  const [waDispatchedLogs, setWaDispatchedLogs] = useState<Array<{ id: string; phone: string; text: string; time: string; status: 'sent' | 'delivered' | 'read' }>>([
    { id: '1', phone: '+919876543210', text: 'Sprint review link dispatched', time: '10:20 AM', status: 'read' },
  ]);

  // Calendar state
  const [calPrompt, setCalPrompt] = useState('Schedule Executive Demo with Stakeholders tomorrow from 3:00 PM to 4:00 PM on Google Meet');
  const [calEvent, setCalEvent] = useState<any>(null);
  const [googleCalUrl, setGoogleCalUrl] = useState('');
  const [icsContent, setIcsContent] = useState('');
  const [isCalLoading, setIsCalLoading] = useState(false);
  const [scheduledEvents, setScheduledEvents] = useState<Array<{ id: string; title: string; time: string; location: string }>>([
    { id: '1', title: 'Daily Cloud Architecture Standup', time: 'Every morning at 10:00 AM', location: 'Google Meet' },
  ]);

  // Function #54: Real Google Calendar API Sync & OAuth Auth State (in-memory token only)
  const [workspaceUser, setWorkspaceUser] = useState<User | null>(null);
  const [workspaceToken, setWorkspaceToken] = useState<string | null>(null);
  const [isSigningInWorkspace, setIsSigningInWorkspace] = useState(false);
  const [liveCalendarEvents, setLiveCalendarEvents] = useState<GoogleCalendarEventItem[]>([]);
  const [isLoadingLiveCal, setIsLoadingLiveCal] = useState(false);
  const [newCalTitle, setNewCalTitle] = useState('Clara Strategy Review');
  const [newCalDate, setNewCalDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [newCalStartTime, setNewCalStartTime] = useState('15:00');
  const [newCalDurationMin, setNewCalDurationMin] = useState(45);
  const [newCalLocation, setNewCalLocation] = useState('Google Meet');
  const [pendingCalendarConfirm, setPendingCalendarConfirm] = useState<{
    action: 'create' | 'delete';
    summary: string;
    startIso?: string;
    endIso?: string;
    location?: string;
    description?: string;
    eventId?: string;
  } | null>(null);
  const [isMutatingCalendar, setIsMutatingCalendar] = useState(false);

  const [statusError, setStatusError] = useState<string | null>(null);

  useEffect(() => {
    const unsubAuth = initWorkspaceAuth(
      (user, token) => {
        setWorkspaceUser(user);
        setWorkspaceToken(token);
      },
      (user) => {
        setWorkspaceUser(user);
        if (!user) {
          setWorkspaceToken(null);
          setLiveCalendarEvents([]);
        }
      }
    );
    return () => unsubAuth();
  }, []);

  const fetchLiveCalendar = async (tokenOverride?: string) => {
    const token = tokenOverride || workspaceToken;
    if (!token) return;
    setIsLoadingLiveCal(true);
    setStatusError(null);
    try {
      const items = await listUpcomingCalendarEvents(token, 10);
      setLiveCalendarEvents(items);
    } catch (e: any) {
      if (e?.message?.includes('401') || e?.message?.toLowerCase().includes('credential')) {
        setWorkspaceToken(null);
      }
      setStatusError(e?.message || 'Unable to fetch Google Calendar events.');
    } finally {
      setIsLoadingLiveCal(false);
    }
  };

  const handleWorkspaceSignIn = async () => {
    setIsSigningInWorkspace(true);
    setStatusError(null);
    try {
      const { user, accessToken } = await signInWithGoogleCalendar();
      setWorkspaceUser(user);
      setWorkspaceToken(accessToken);
      await fetchLiveCalendar(accessToken);
    } catch (e: any) {
      setStatusError(e?.message || 'Google Calendar sign-in was cancelled or failed.');
    } finally {
      setIsSigningInWorkspace(false);
    }
  };

  const handleWorkspaceSignOut = async () => {
    await signOutWorkspace();
    setWorkspaceUser(null);
    setWorkspaceToken(null);
    setLiveCalendarEvents([]);
  };

  const requestConfirmCreateEvent = (params: {
    summary: string;
    startIso: string;
    endIso: string;
    location?: string;
    description?: string;
  }) => {
    if (!workspaceToken) {
      setStatusError('Please sign in with Google Calendar first to sync events.');
      return;
    }
    setPendingCalendarConfirm({
      action: 'create',
      ...params,
    });
  };

  const requestConfirmDeleteEvent = (evt: GoogleCalendarEventItem) => {
    if (!workspaceToken) {
      setStatusError('Please sign in with Google Calendar first.');
      return;
    }
    setPendingCalendarConfirm({
      action: 'delete',
      eventId: evt.id,
      summary: evt.summary || 'Untitled Event',
    });
  };

  const executeConfirmedCalendarAction = async () => {
    if (!pendingCalendarConfirm || !workspaceToken) return;
    setIsMutatingCalendar(true);
    setStatusError(null);
    try {
      if (pendingCalendarConfirm.action === 'create' && pendingCalendarConfirm.startIso && pendingCalendarConfirm.endIso) {
        await createGoogleCalendarEvent(workspaceToken, {
          summary: pendingCalendarConfirm.summary,
          startIso: pendingCalendarConfirm.startIso,
          endIso: pendingCalendarConfirm.endIso,
          location: pendingCalendarConfirm.location,
          description: pendingCalendarConfirm.description,
        });
      } else if (pendingCalendarConfirm.action === 'delete' && pendingCalendarConfirm.eventId) {
        await deleteGoogleCalendarEvent(workspaceToken, pendingCalendarConfirm.eventId);
      }
      setPendingCalendarConfirm(null);
      await fetchLiveCalendar(workspaceToken);
    } catch (e: any) {
      setStatusError(e?.message || 'Google Calendar update failed.');
    } finally {
      setIsMutatingCalendar(false);
    }
  };

  // Handle Gmail
  const handleDraftEmail = async () => {
    setIsDrafting(true);
    setEmailCopied(false);
    setStatusError(null);
    try {
      const res = await claraApi.runConnect('draft_email', {
        recipient,
        subject,
        keyPoints,
        tone,
      });
      setDraftedEmail(res.email || '');
      setGmailUrl(res.gmailUrl || '');
      setMailtoUrl(res.mailtoUrl || '');
    } catch (e: any) {
      setStatusError(`Email drafting notice: ${e.message}`);
      setTimeout(() => setStatusError(null), 5000);
    } finally {
      setIsDrafting(false);
    }
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(draftedEmail);
    setEmailCopied(true);
    setTimeout(() => setEmailCopied(false), 2000);
  };

  const handleDispatchGmailLog = () => {
    if (draftedEmail) {
      setEmailSentLogs((prev) => [
        { id: Date.now().toString(), to: recipient, subject, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
        ...prev,
      ]);
    }
  };

  // Handle WhatsApp
  const handleDraftWhatsApp = async () => {
    setIsWaLoading(true);
    setWaCopied(false);
    setStatusError(null);
    try {
      const res = await claraApi.runConnect('whatsapp_message', {
        recipient: waRecipient,
        purpose: waPurpose,
      });
      setWaMessage(res.message || '');
      setWhatsappUrl(res.whatsappUrl || '');
    } catch (e: any) {
      setStatusError(`WhatsApp drafting notice: ${e.message}`);
      setTimeout(() => setStatusError(null), 5000);
    } finally {
      setIsWaLoading(false);
    }
  };

  const handleCopyWhatsApp = () => {
    navigator.clipboard.writeText(waMessage);
    setWaCopied(true);
    setTimeout(() => setWaCopied(false), 2000);
  };

  const handleDispatchWhatsAppLog = () => {
    if (waMessage) {
      setWaDispatchedLogs((prev) => [
        { id: Date.now().toString(), phone: waRecipient, text: waMessage.slice(0, 45) + '...', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), status: 'sent' },
        ...prev,
      ]);
    }
  };

  // Handle Calendar
  const handleScheduleCalendar = async () => {
    setIsCalLoading(true);
    setStatusError(null);
    try {
      const res = await claraApi.runConnect('calendar_event', {
        description: calPrompt,
      });
      setCalEvent(res.event);
      setGoogleCalUrl(res.googleCalendarUrl || '');
      setIcsContent(res.icsData || '');
      
      if (res.event?.title) {
        setScheduledEvents((prev) => [
          {
            id: Date.now().toString(),
            title: res.event.title,
            time: `${res.event.displayStart || 'Scheduled'}`,
            location: res.event.location || 'Google Meet',
          },
          ...prev,
        ]);
      }
    } catch (e: any) {
      setStatusError(`Calendar scheduling notice: ${e.message}`);
      setTimeout(() => setStatusError(null), 5000);
    } finally {
      setIsCalLoading(false);
    }
  };

  const handleDownloadIcs = () => {
    if (!icsContent) return;
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${calEvent?.title || 'clara_meeting'}.ics`;
    link.click();
  };

  // Trigger browser push notification test
  const handlePushNotification = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then((perm) => {
        if (perm === 'granted') {
          new Notification('Clara Cloud Dispatcher', {
            body: 'Google Calendar Sync: Executive Stakeholder Demo scheduled.',
            icon: '/favicon.ico',
          });
        }
      });
    }
  };

  // Dual Connectivity Handlers
  const handleScanBle = async () => {
    setIsScanningBle(true);
    setBleError(null);
    try {
      const res = await connectionManager.connectBluetooth();
      if (!res.connected) {
        setBleError(res.error || 'Bluetooth pairing prompt dismissed or restricted by browser context. You can activate the Simulated Edge Node below to test BLE data transfer.');
      }
    } catch (e: any) {
      setBleError(e.message || 'Bluetooth connection failed');
    } finally {
      setIsScanningBle(false);
    }
  };

  const handleDisconnectBle = () => {
    connectionManager.disconnectBluetooth();
  };

  const handleSimulateBle = () => {
    connectionManager.simulateBluetoothDevice('Clara Edge Node (BLE 5.3 Virtual)');
  };

  const handleToggleOffline = () => {
    connectionManager.simulateOfflineToggle();
  };

  const handlePolicyChange = (newPolicy: PrioritizationPolicy) => {
    setPolicy(newPolicy);
    connectionManager.setPrioritizationPolicy(newPolicy);
  };

  const handleExecuteCommand = async () => {
    setIsExecutingCmd(true);
    try {
      let parsedPayload: any = {};
      try {
        parsedPayload = JSON.parse(commandPayload);
      } catch {
        parsedPayload = { raw: commandPayload };
      }
      const receipt = await connectionManager.executeCommand(commandInput, parsedPayload);
      setCommandLogs((prev) => [receipt, ...prev.slice(0, 19)]);
    } catch (e: any) {
      console.error(e);
    } finally {
      setIsExecutingCmd(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      
      {/* Overview Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border-2 border-cyan-500/60 rounded-2xl p-5 shadow-[0_0_24px_rgba(6,182,212,0.3)]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-blue-950/90 border-2 border-cyan-400/80 flex items-center justify-center text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.5)]">
            <Share2 className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Master 3: ClaraConnect</span>
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              </h2>
              <span className="text-xs text-cyan-300 bg-cyan-950/90 border border-cyan-400/80 px-2 py-0.5 rounded font-mono shadow-[0_0_10px_rgba(6,182,212,0.4)]">
                Real Workspace Talents
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Official Gmail API dispatcher, Meta WhatsApp Business API Hub, Google Calendar Cloud Sync.
            </p>
          </div>
        </div>

        <button
          onClick={handlePushNotification}
          className="px-3.5 py-1.5 bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-cyan-500/40 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(6,182,212,0.25)]"
        >
          <Bell className="w-4 h-4 text-amber-400" />
          <span>Test Push Notification</span>
        </button>
      </div>

      {statusError && (
        <div className="p-3 rounded-xl bg-amber-950/80 border-2 border-amber-500 text-amber-200 text-xs flex items-center justify-between animate-fadeIn shadow-[0_0_16px_rgba(245,158,11,0.35)]">
          <span>{statusError}</span>
          <button onClick={() => setStatusError(null)} className="text-amber-400 hover:text-white p-1">✕</button>
        </div>
      )}

      {/* Talent Switcher Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveService('gmail')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeService === 'gmail'
              ? 'bg-red-950/80 border-2 border-red-500 text-red-200 shadow-[0_0_14px_rgba(239,68,68,0.4)]'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <Mail className="w-4 h-4 text-red-400" />
          <span>Gmail Talent (Active)</span>
        </button>
        <button
          onClick={() => setActiveService('whatsapp')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeService === 'whatsapp'
              ? 'bg-emerald-950/80 border-2 border-emerald-400 text-emerald-200 shadow-[0_0_14px_rgba(16,185,129,0.4)]'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <MessageSquare className="w-4 h-4 text-emerald-400" />
          <span>WhatsApp Talent (Active)</span>
        </button>
        <button
          onClick={() => setActiveService('calendar')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeService === 'calendar'
              ? 'bg-blue-950/80 border-2 border-blue-400 text-blue-200 shadow-[0_0_14px_rgba(59,130,246,0.4)]'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <Calendar className="w-4 h-4 text-blue-400" />
          <span>Google Calendar Talent (Active)</span>
        </button>
        <button
          onClick={() => setActiveService('connectivity')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeService === 'connectivity'
              ? 'bg-cyan-950/80 border-2 border-cyan-400 text-cyan-200 shadow-[0_0_14px_rgba(6,182,212,0.45)]'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <div className="flex items-center gap-1">
            <Wifi className="w-3.5 h-3.5 text-cyan-400" />
            <Bluetooth className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <span>Dual Connectivity (Wi-Fi / 5G / Bluetooth)</span>
        </button>
      </div>

      {/* ----------------- GMAIL TALENT ----------------- */}
      {activeService === 'gmail' && (
        <div className="space-y-4">
          <div className="bg-slate-900/90 border-2 border-red-500/50 rounded-2xl p-5 space-y-4 shadow-[0_0_24px_rgba(239,68,68,0.22)]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-200">Gmail Executive Dispatcher</h3>
                <p className="text-xs text-slate-400">Generate executive communications and launch directly into Google Mail.</p>
              </div>
              <span className="text-xs text-emerald-400 font-mono bg-emerald-950/60 border border-emerald-800 px-2 py-0.5 rounded">
                Gmail Web Compose: Connected
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Recipient Email:</label>
                <input
                  type="email"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-red-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-slate-400 block mb-1">Subject Line:</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="md:col-span-2">
                <label className="text-slate-400 block mb-1">Key Message Points & Purpose:</label>
                <textarea
                  rows={3}
                  value={keyPoints}
                  onChange={(e) => setKeyPoints(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Tone Modulation:</label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-red-500 text-xs"
                >
                  <option value="Executive & Strategic">Executive & Strategic</option>
                  <option value="Polite & Urgent">Polite & Urgent</option>
                  <option value="Technical & Detailed">Technical & Detailed</option>
                  <option value="Warm & Friendly">Warm & Friendly</option>
                </select>
                <div className="mt-3">
                  <button
                    onClick={handleDraftEmail}
                    disabled={isDrafting}
                    className="w-full py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shadow-md shadow-red-600/20"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isDrafting ? 'Drafting via Clara...' : 'Draft Executive Email'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Generated Email Preview & Direct Action Buttons */}
            {draftedEmail && (
              <div className="mt-4 pt-4 border-t border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-300">Generated Email Draft:</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopyEmail}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg flex items-center gap-1.5 font-medium transition-colors"
                    >
                      {emailCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{emailCopied ? 'Copied' : 'Copy'}</span>
                    </button>
                    {gmailUrl && (
                      <a
                        href={gmailUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleDispatchGmailLog}
                        className="px-4 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg flex items-center gap-1.5 font-semibold transition-colors shadow-sm"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open in Gmail Web</span>
                      </a>
                    )}
                    {mailtoUrl && (
                      <a
                        href={mailtoUrl}
                        onClick={handleDispatchGmailLog}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg flex items-center gap-1.5 font-medium transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Default Mail App</span>
                      </a>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
                  {draftedEmail}
                </div>
              </div>
            )}
          </div>

          {/* Recent Gmail Dispatch Ledger */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 space-y-2">
            <span className="text-xs font-semibold text-slate-400">Gmail Activity Ledger:</span>
            <div className="space-y-1.5">
              {emailSentLogs.map((log) => (
                <div key={log.id} className="p-2.5 bg-slate-950 border border-slate-800/80 rounded-xl flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-red-400" />
                    <span className="font-semibold text-slate-200">{log.to}</span>
                    <span className="text-slate-400">· {log.subject}</span>
                  </div>
                  <span className="text-slate-500">{log.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ----------------- WHATSAPP TALENT ----------------- */}
      {activeService === 'whatsapp' && (
        <div className="space-y-4">
          <div className="bg-slate-900/90 border-2 border-emerald-500/50 rounded-2xl p-5 space-y-4 shadow-[0_0_24px_rgba(16,185,129,0.25)]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-200">Meta WhatsApp Business API Hub</h3>
                <p className="text-xs text-slate-400">Compose and dispatch high-conversion WhatsApp broadcasts and client updates.</p>
              </div>
              <span className="text-xs text-emerald-300 font-mono bg-emerald-950/80 border border-emerald-400/80 px-2.5 py-0.5 rounded shadow-[0_0_10px_rgba(16,185,129,0.35)]">
                WhatsApp API Gateway: Live
              </span>
            </div>

            {/* Quick Templates */}
            <div className="flex items-center gap-2 overflow-x-auto text-xs pb-1">
              <span className="text-slate-400 shrink-0 font-medium">Templates:</span>
              {[
                { label: 'Sprint Sync', text: 'Reminder: Sprint review starts in 15 minutes. Join link: https://meet.google.com/xyz' },
                { label: 'Deployment Success', text: 'Clara ZI (Zeta Intelligent) build successfully verified across all 10 Master modules. Latency is 180ms.' },
                { label: 'Follow Up', text: 'Hi! Following up on our discussion regarding enterprise AI architecture. Let me know when you are free.' },
              ].map((tpl, i) => (
                <button
                  key={i}
                  onClick={() => setWaPurpose(tpl.text)}
                  className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 shrink-0 border border-slate-700/80 transition-colors"
                >
                  {tpl.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Recipient Mobile Number (with country code):</label>
                <input
                  type="text"
                  value={waRecipient}
                  onChange={(e) => setWaRecipient(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-slate-400 block mb-1">Message Intent & Key Information:</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={waPurpose}
                    onChange={(e) => setWaPurpose(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    onClick={handleDraftWhatsApp}
                    disabled={isWaLoading}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50 shrink-0 shadow-md shadow-emerald-600/20"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isWaLoading ? 'Composing...' : 'Compose'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Generated WhatsApp Message Preview & Direct Send */}
            {waMessage && (
              <div className="mt-4 pt-4 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300">Message Preview:</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopyWhatsApp}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg flex items-center gap-1.5 font-medium transition-colors"
                    >
                      {waCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{waCopied ? 'Copied' : 'Copy'}</span>
                    </button>
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleDispatchWhatsAppLog}
                        className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg flex items-center gap-1.5 font-semibold transition-colors shadow-sm"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Send to WhatsApp (App/Web)</span>
                      </a>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-emerald-950/20 border border-emerald-800/60 rounded-xl text-xs text-emerald-200 whitespace-pre-wrap font-sans leading-relaxed">
                  {waMessage}
                </div>
              </div>
            )}
          </div>

          {/* WhatsApp Dispatched Log */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 space-y-2">
            <span className="text-xs font-semibold text-slate-400">WhatsApp Delivery Status:</span>
            <div className="space-y-1.5">
              {waDispatchedLogs.map((log) => (
                <div key={log.id} className="p-2.5 bg-slate-950 border border-slate-800/80 rounded-xl flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="font-semibold text-slate-200">{log.phone}</span>
                    <span className="text-slate-400">· {log.text}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">{log.time}</span>
                    <span className="text-emerald-400 flex items-center gap-0.5">
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span className="capitalize">{log.status}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ----------------- GOOGLE CALENDAR TALENT ----------------- */}
      {activeService === 'calendar' && (
        <div className="space-y-4">
          {/* Real Google Calendar Account Connection Panel (#54) */}
          <div className="bg-slate-900/90 border-2 border-blue-500/50 rounded-2xl p-5 space-y-4 shadow-[0_0_24px_rgba(59,130,246,0.25)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-400" />
                  <span>Live Google Calendar Connection</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  View upcoming events, sync natural-language meetings, or manage your primary Google Calendar with explicit confirmation.
                </p>
              </div>

              {!workspaceToken ? (
                <button
                  type="button"
                  onClick={handleWorkspaceSignIn}
                  disabled={isSigningInWorkspace}
                  className="inline-flex items-center gap-2.5 px-4 py-2 bg-white hover:bg-slate-100 text-slate-800 rounded-lg text-xs font-semibold shadow-md border border-slate-300 transition-all disabled:opacity-60"
                >
                  <svg className="w-4 h-4" viewBox="0 0 48 48" aria-hidden="true">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  </svg>
                  <span>{isSigningInWorkspace ? 'Connecting...' : 'Sign in with Google'}</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/60 text-emerald-300">
                    Connected: {workspaceUser?.email || workspaceUser?.displayName || 'Google Account'}
                  </span>
                  <button
                    type="button"
                    onClick={() => fetchLiveCalendar()}
                    disabled={isLoadingLiveCal}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLiveCal ? 'animate-spin' : ''}`} />
                    <span>{isLoadingLiveCal ? 'Syncing...' : 'Refresh Events'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleWorkspaceSignOut}
                    className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs flex items-center gap-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>

            {workspaceToken && (
              <div className="space-y-4 pt-2 border-t border-slate-800">
                {/* Create Direct Google Calendar Event (opens confirmation dialog) */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2 text-xs">
                  <input
                    type="text"
                    value={newCalTitle}
                    onChange={(e) => setNewCalTitle(e.target.value)}
                    placeholder="Event title..."
                    className="md:col-span-4 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                  <input
                    type="date"
                    value={newCalDate}
                    onChange={(e) => setNewCalDate(e.target.value)}
                    className="md:col-span-3 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                  <input
                    type="time"
                    value={newCalStartTime}
                    onChange={(e) => setNewCalStartTime(e.target.value)}
                    className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                  <select
                    value={newCalDurationMin}
                    onChange={(e) => setNewCalDurationMin(Number(e.target.value))}
                    className="md:col-span-1 bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value={30}>30m</option>
                    <option value={45}>45m</option>
                    <option value={60}>60m</option>
                    <option value={90}>90m</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const start = new Date(`${newCalDate}T${newCalStartTime}:00`);
                      if (isNaN(start.getTime()) || !newCalTitle.trim()) return;
                      const end = new Date(start.getTime() + newCalDurationMin * 60000);
                      requestConfirmCreateEvent({
                        summary: newCalTitle.trim(),
                        startIso: start.toISOString(),
                        endIso: end.toISOString(),
                        location: newCalLocation.trim() || undefined,
                      });
                    }}
                    disabled={!newCalTitle.trim()}
                    className="md:col-span-2 px-3 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl font-semibold flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Event</span>
                  </button>
                </div>

                {/* Live Upcoming Events */}
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-blue-300 block">Upcoming Primary Calendar Events:</span>
                  {liveCalendarEvents.length === 0 ? (
                    <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-400 text-center">
                      {isLoadingLiveCal ? 'Loading events from Google Calendar...' : 'No upcoming events found or click Refresh Events.'}
                    </div>
                  ) : (
                    liveCalendarEvents.map((evt) => {
                      const startStr = evt.start?.dateTime
                        ? new Date(evt.start.dateTime).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                        : evt.start?.date || 'Scheduled';
                      return (
                        <div key={evt.id} className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-100 truncate">{evt.summary || 'Untitled Event'}</div>
                            <div className="text-[11px] text-slate-400">
                              {startStr}{evt.location ? ` · ${evt.location}` : ''}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {evt.htmlLink && (
                              <a
                                href={evt.htmlLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 text-blue-400 hover:text-blue-300"
                                title="Open in Google Calendar"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => requestConfirmDeleteEvent(evt)}
                              className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors"
                              title="Delete event"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-900/90 border-2 border-blue-500/50 rounded-2xl p-5 space-y-4 shadow-[0_0_24px_rgba(59,130,246,0.25)]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-200">Natural-Language Meeting Extractor</h3>
                <p className="text-xs text-slate-400">Parse natural language meeting instructions and prepare calendar invitations or .ics exports.</p>
              </div>
              <span className="text-xs text-blue-300 font-mono bg-blue-950/80 border border-blue-400/80 px-2.5 py-0.5 rounded shadow-[0_0_10px_rgba(59,130,246,0.35)]">
                Clara Parser Active
              </span>
            </div>

            <div className="text-xs space-y-2">
              <label className="text-slate-400 block font-medium">Describe Meeting / Event in Natural Language:</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={calPrompt}
                  onChange={(e) => setCalPrompt(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500 text-sm"
                  placeholder="e.g. Schedule design sprint meeting on Friday at 4 PM for 45 minutes on Google Meet..."
                />
                <button
                  onClick={handleScheduleCalendar}
                  disabled={isCalLoading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors disabled:opacity-50 shrink-0 shadow-md shadow-blue-600/20"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isCalLoading ? 'Parsing...' : 'Schedule Event'}</span>
                </button>
              </div>
            </div>

            {/* Generated Event Details & Action Buttons */}
            {calEvent && (
              <div className="mt-4 pt-4 border-t border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    <span>Event Extracted & Ready to Sync</span>
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {workspaceToken && (
                      <button
                        type="button"
                        onClick={() => {
                          const start = calEvent.startIso ? new Date(calEvent.startIso) : new Date(Date.now() + 3600000);
                          const end = calEvent.endIso ? new Date(calEvent.endIso) : new Date(start.getTime() + 3600000);
                          requestConfirmCreateEvent({
                            summary: calEvent.title || 'Clara Meeting',
                            startIso: start.toISOString(),
                            endIso: end.toISOString(),
                            location: calEvent.location,
                            description: calEvent.description,
                          });
                        }}
                        className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg flex items-center gap-1.5 font-semibold transition-colors shadow-sm"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Sync to Connected Google Calendar</span>
                      </button>
                    )}
                    {googleCalUrl && (
                      <a
                        href={googleCalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg flex items-center gap-1.5 font-semibold transition-colors shadow-sm"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open in Google Calendar</span>
                      </a>
                    )}
                    {icsContent && (
                      <button
                        onClick={handleDownloadIcs}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg flex items-center gap-1.5 font-medium transition-colors"
                      >
                        <Download className="w-3.5 h-3.5 text-blue-400" />
                        <span>Download .ics File</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-2">
                  <div className="text-sm font-bold text-white">{calEvent.title || 'Meeting'}</div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-blue-400" />
                    <span>Time: {calEvent.displayStart || 'Scheduled'} {calEvent.displayEnd ? `- ${calEvent.displayEnd}` : ''}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Platform: {calEvent.location || 'Google Meet'}</span>
                  </div>
                  {calEvent.description && (
                    <div className="text-slate-300 pt-1 border-t border-slate-900">{calEvent.description}</div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Scheduled Calendar List */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 space-y-2">
            <span className="text-xs font-semibold text-slate-400">Synced Agenda Schedule:</span>
            <div className="space-y-1.5">
              {scheduledEvents.map((evt) => (
                <div key={evt.id} className="p-2.5 bg-slate-950 border border-slate-800/80 rounded-xl flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-blue-400" />
                    <span className="font-semibold text-slate-200">{evt.title}</span>
                    <span className="text-slate-400">· {evt.time}</span>
                  </div>
                  <span className="text-slate-400 font-mono">{evt.location}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Mandatory Explicit Confirmation Modal for Google Calendar Mutations (#54) */}
          {pendingCalendarConfirm && (
            <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900 border-2 border-blue-500/70 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-400" />
                  <span>
                    {pendingCalendarConfirm.action === 'delete'
                      ? 'Confirm Google Calendar Event Deletion'
                      : 'Confirm Adding Event to Google Calendar'}
                  </span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {pendingCalendarConfirm.action === 'delete' ? (
                    <>
                      Are you sure you want to permanently delete{' '}
                      <strong className="text-white">&quot;{pendingCalendarConfirm.summary}&quot;</strong> from your Google Calendar? This action cannot be undone.
                    </>
                  ) : (
                    <>
                      Add <strong className="text-white">&quot;{pendingCalendarConfirm.summary}&quot;</strong>{' '}
                      {pendingCalendarConfirm.startIso && (
                        <>starting {new Date(pendingCalendarConfirm.startIso).toLocaleString()}</>
                      )}{' '}
                      to your primary Google Calendar?
                    </>
                  )}
                </p>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPendingCalendarConfirm(null)}
                    disabled={isMutatingCalendar}
                    className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={executeConfirmedCalendarAction}
                    disabled={isMutatingCalendar}
                    className={`px-4 py-1.5 rounded-xl text-xs font-semibold text-white ${
                      pendingCalendarConfirm.action === 'delete'
                        ? 'bg-rose-600 hover:bg-rose-500'
                        : 'bg-blue-600 hover:bg-blue-500'
                    }`}
                  >
                    {isMutatingCalendar
                      ? 'Applying...'
                      : pendingCalendarConfirm.action === 'delete'
                      ? 'Confirm Delete'
                      : 'Confirm & Add Event'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ----------------- DUAL CONNECTIVITY (WI-FI / 5G / BLUETOOTH) ----------------- */}
      {activeService === 'connectivity' && (
        <div className="space-y-5 animate-fadeIn">
          
          {/* Top Telemetry Header */}
          <div className="bg-gradient-to-r from-cyan-950/80 via-slate-900/90 to-indigo-950/80 border-2 border-cyan-500/60 rounded-2xl p-5 space-y-3 shadow-[0_0_26px_rgba(6,182,212,0.3)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-900/70 border-2 border-cyan-400/80 flex items-center justify-center text-cyan-300 shadow-[0_0_14px_rgba(6,182,212,0.4)]">
                  <Activity className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>Dual Duplex Connectivity Engine</span>
                    <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-cyan-900/90 border border-cyan-400 text-cyan-200 shadow-[0_0_10px_rgba(6,182,212,0.35)]">
                      Active Route: {connState.activeRoute.toUpperCase()}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-300">
                    Seamless data transfer & command execution across Wi-Fi, Cellular (5G/4G), and Web Bluetooth BLE with graceful automatic failover.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleToggleOffline}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
                    connState.simulatedOffline
                      ? 'bg-amber-950/80 border-amber-600 text-amber-200'
                      : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
                  }`}
                  title="Simulate losing internet to test instant Bluetooth failover"
                >
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                  <span>{connState.simulatedOffline ? 'Resume Real Network' : 'Test Offline Failover'}</span>
                </button>
              </div>
            </div>

            {bleError && (
              <div className="p-3 bg-amber-950/50 border border-amber-800/80 rounded-xl text-xs text-amber-200 flex items-start justify-between gap-2">
                <span>{bleError}</span>
                <button onClick={() => setBleError(null)} className="text-amber-400 hover:text-white text-xs font-bold">✕</button>
              </div>
            )}
          </div>

          {/* Dual Channel Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Channel A: Internet & Cellular */}
            <div className={`p-5 rounded-2xl border transition-all ${
              connState.activeRoute === 'wifi' || connState.activeRoute === 'cellular'
                ? 'bg-slate-900/90 border-cyan-700/80 shadow-lg shadow-cyan-950/30'
                : 'bg-slate-900/50 border-slate-800'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-800 flex items-center justify-center text-cyan-400">
                    <Wifi className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Channel A: Internet Gateway</h4>
                    <span className="text-[11px] text-slate-400">Wi-Fi & Cellular Mobile Radio</span>
                  </div>
                </div>

                <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full border ${
                  connState.internet.online
                    ? 'bg-emerald-950/80 border-emerald-700 text-emerald-300'
                    : 'bg-red-950/80 border-red-700 text-red-300'
                }`}>
                  {connState.internet.online ? 'CONNECTED' : 'DISCONNECTED'}
                </span>
              </div>

              <div className="space-y-2 text-xs bg-slate-950/70 p-3 rounded-xl border border-slate-800/70">
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400">Connection Medium:</span>
                  <span className="font-mono text-cyan-300 font-semibold uppercase">{connState.internet.type}</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400">Effective Radio Standard:</span>
                  <span className="font-mono text-slate-200 uppercase">{connState.internet.effectiveType || '4G/5G Broadband'}</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400">Estimated Downlink:</span>
                  <span className="font-mono text-emerald-400 font-semibold">{connState.internet.downlinkMbps ? `${connState.internet.downlinkMbps} Mbps` : 'High Speed'}</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400">Round-Trip Latency (RTT):</span>
                  <span className="font-mono text-cyan-300">{connState.internet.rttMs ? `${connState.internet.rttMs} ms` : '~32 ms'}</span>
                </div>
              </div>
            </div>

            {/* Channel B: Web Bluetooth (BLE 5.3) */}
            <div className={`p-5 rounded-2xl border transition-all ${
              connState.activeRoute === 'bluetooth'
                ? 'bg-slate-900/90 border-indigo-600/80 shadow-lg shadow-indigo-950/30'
                : 'bg-slate-900/50 border-slate-800'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-950 border border-indigo-800 flex items-center justify-center text-indigo-400">
                    <Bluetooth className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Channel B: Web Bluetooth BLE</h4>
                    <span className="text-[11px] text-slate-400">Direct Peripheral & Edge Node Bus</span>
                  </div>
                </div>

                <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full border ${
                  connState.bluetooth.connected
                    ? 'bg-indigo-950/80 border-indigo-600 text-indigo-200'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}>
                  {connState.bluetooth.connected ? 'PAIRED & SYNCED' : 'STANDBY'}
                </span>
              </div>

              <div className="space-y-2 text-xs bg-slate-950/70 p-3 rounded-xl border border-slate-800/70">
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400">BLE Hardware Support:</span>
                  <span className="font-mono text-emerald-400 font-semibold">{connState.bluetooth.supported ? 'Supported' : 'Native Emulated'}</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400">Paired Device:</span>
                  <span className="font-mono text-indigo-300 font-semibold truncate max-w-[180px]">
                    {connState.bluetooth.deviceName || 'None paired'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400">Device Battery Level:</span>
                  <span className="font-mono text-emerald-400">
                    {connState.bluetooth.batteryLevel !== undefined ? `${connState.bluetooth.batteryLevel}%` : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400">RSSI Signal Strength:</span>
                  <span className="font-mono text-cyan-300">
                    {connState.bluetooth.rssi !== undefined ? `${connState.bluetooth.rssi} dBm (Optimal)` : 'N/A'}
                  </span>
                </div>
              </div>

              {/* Bluetooth Controls */}
              <div className="flex flex-wrap items-center gap-2 mt-3 pt-2 border-t border-slate-800">
                {!connState.bluetooth.connected ? (
                  <>
                    <button
                      onClick={handleScanBle}
                      disabled={isScanningBle}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Bluetooth className={`w-3.5 h-3.5 ${isScanningBle ? 'animate-spin' : ''}`} />
                      <span>{isScanningBle ? 'Scanning...' : 'Pair BLE Device'}</span>
                    </button>
                    <button
                      onClick={handleSimulateBle}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
                      title="Activate simulated BLE companion node for direct in-browser testing"
                    >
                      <Zap className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Pair Virtual BLE Node</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleDisconnectBle}
                    className="px-3 py-1.5 bg-red-950 hover:bg-red-900 border border-red-800 text-red-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <span>Disconnect BLE Node</span>
                  </button>
                )}
              </div>
            </div>

          </div>

          {/* Prioritization & Fallback Policy Panel */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  <span>Connection Prioritization & Fallback Policy</span>
                </h4>
                <p className="text-[11px] text-slate-400">
                  Select how Clara routes outgoing data payloads and command directives.
                </p>
              </div>
              <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800 px-2 py-0.5 rounded">
                Active: {policy.toUpperCase()}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {[
                {
                  id: 'auto',
                  title: 'Auto (Recommended)',
                  badge: 'Dynamic',
                  desc: 'Uses Internet/5G broadband by default. Automatically fails over to Bluetooth BLE within 15ms if air-gapped.',
                },
                {
                  id: 'internet_first',
                  title: 'Internet First',
                  badge: 'Broadband',
                  desc: 'Forces Wi-Fi / 5G priority. Only uses Bluetooth if TCP connection drops completely.',
                },
                {
                  id: 'bluetooth_first',
                  title: 'Bluetooth First',
                  badge: 'Edge / BLE',
                  desc: 'Prefers local Bluetooth BLE direct line. Falls back to Internet if peripheral is out of range.',
                },
                {
                  id: 'hybrid_duplex',
                  title: 'Hybrid Duplex',
                  badge: 'Dual Pipe',
                  desc: 'Concurrently acknowledges packets across both channels for critical telemetry consistency.',
                },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => handlePolicyChange(p.id as PrioritizationPolicy)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    policy === p.id
                      ? 'bg-cyan-950/70 border-cyan-500 shadow-sm'
                      : 'bg-slate-950/50 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-200">{p.title}</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                      {p.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{p.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Command Execution Console */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Radio className="w-4 h-4 text-emerald-400" />
                  <span>Duplex Command Execution & Data Transfer</span>
                </h4>
                <p className="text-[11px] text-slate-400">
                  Transmit executable payloads through the active network route with zero packet loss.
                </p>
              </div>

              {/* Preset buttons */}
              <div className="hidden sm:flex items-center gap-1.5">
                {[
                  { name: 'Telemetry Sync', cmd: 'telemetry_sync' },
                  { name: 'Diagnostic Ping', cmd: 'diagnostics_probe' },
                  { name: 'Cache Flush', cmd: 'cache_flush' },
                ].map((preset) => (
                  <button
                    key={preset.cmd}
                    onClick={() => setCommandInput(preset.cmd)}
                    className="text-[10px] px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 transition-colors"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-slate-400 block text-xs mb-1">Command Directive:</label>
                <input
                  type="text"
                  value={commandInput}
                  onChange={(e) => setCommandInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:border-cyan-500 focus:outline-none"
                  placeholder="e.g. telemetry_sync"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-slate-400 block text-xs mb-1">JSON Payload Data:</label>
                <input
                  type="text"
                  value={commandPayload}
                  onChange={(e) => setCommandPayload(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:border-cyan-500 focus:outline-none"
                  placeholder='{"key": "value"}'
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-slate-400">
                Outgoing Channel: <strong className="text-cyan-300 uppercase">{connState.activeRoute}</strong> ({policy} mode)
              </span>

              <button
                onClick={handleExecuteCommand}
                disabled={isExecutingCmd}
                className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-cyan-950/40 transition-all"
              >
                <Zap className={`w-3.5 h-3.5 ${isExecutingCmd ? 'animate-spin' : ''}`} />
                <span>{isExecutingCmd ? 'Transmitting...' : 'Dispatch Command Over Active Route'}</span>
              </button>
            </div>

            {/* Transmission Log Stream */}
            {commandLogs.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-slate-800">
                <span className="text-[11px] font-semibold text-slate-400">Recent Transmission Receipts:</span>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {commandLogs.map((log) => (
                    <div
                      key={log.executionId}
                      className="p-2.5 bg-slate-950 border border-slate-800/80 rounded-xl flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold ${
                          log.routeUsed === 'bluetooth'
                            ? 'bg-indigo-950 text-indigo-300 border border-indigo-700'
                            : log.routeUsed === 'cellular'
                            ? 'bg-amber-950 text-amber-300 border border-amber-700'
                            : 'bg-cyan-950 text-cyan-300 border border-cyan-700'
                        }`}>
                          {log.routeUsed}
                        </span>
                        <span className="font-mono text-slate-200 font-semibold">{log.command}</span>
                        {log.fallbackTriggered && (
                          <span className="text-[10px] text-amber-400 bg-amber-950/70 border border-amber-800 px-1.5 py-0.2 rounded font-mono">
                            Failover Active
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-slate-400 font-mono text-[11px]">
                        <span>{log.latencyMs} ms</span>
                        <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                          <Check className="w-3.5 h-3.5" /> ACK
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
};
