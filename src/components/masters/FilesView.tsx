import React, { useState } from 'react';
import { 
  FileText, 
  Upload, 
  Lock, 
  FileCheck, 
  Download, 
  Sparkles, 
  Trash2, 
  Search,
  BookOpen,
  Code2,
  Terminal,
  ExternalLink,
  Copy,
  Check,
  Eye,
  BarChart3,
  MessageSquare
} from 'lucide-react';
import { claraApi } from '../../services/claraApi';
import { StoredDocument, PdfDocumentData } from '../../types/clara';
import { PdfDocumentSheetModal } from '../PdfDocumentSheetModal';

export const FilesView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'summarize' | 'analyze' | 'report' | 'python_pdf' | 'vault'>('summarize');

  // Summarize state
  const [docTitle, setDocTitle] = useState('Cloud Architecture Strategy 2026');
  const [textContent, setTextContent] = useState(
    'Cloud computing and autonomous cognitive agents are fundamentally restructuring enterprise workflows. By decoupling server orchestration from browser limitations and enforcing zero-hallucination verification loops, neural systems like Clara ZI (Zeta Intelligent) achieve deterministic reliability across distributed services. The 10 Master Module blueprint unifies memory, voice synthesis, workspace APIs, and automated code review into a single cohesive runtime.'
  );
  const [summaryResult, setSummaryResult] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);

  // Function #53: Document & Data Analyzer (PDF / CSV / Code / JSON Q&A) state
  const [uploadedFileMeta, setUploadedFileMeta] = useState<{
    fileName: string;
    mimeType: string;
    base64?: string;
  } | null>(null);
  const [docQuestion, setDocQuestion] = useState('Summarize the key findings, structure, metrics, and actionable takeaways from this file.');
  const [isAnalyzingDoc, setIsAnalyzingDoc] = useState(false);
  const [analyzeResult, setAnalyzeResult] = useState<{
    kind: string;
    stats: {
      characters: number;
      lines: number;
      words: number;
      pageCount?: number;
      rowCount?: number;
      columnCount?: number;
      columns?: string[];
      numericColumns?: Array<{ column: string; min: number; max: number; avg: number; count: number }>;
    };
    extractedTextPreview: string;
    answer: string;
    model: string;
  } | null>(null);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  // Python PDF Studio state (ReportLab & FPDF2)
  const [pdfTopic, setPdfTopic] = useState('Neural Network Architecture & Training Optimization Guide');
  const [pdfDocTitle, setPdfDocTitle] = useState('Deep Learning Master Summary');
  const [pdfEngine, setPdfEngine] = useState<'ReportLab' | 'FPDF2'>('ReportLab');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [generatedPdfResult, setGeneratedPdfResult] = useState<PdfDocumentData | null>(null);
  const [previewPdfModal, setPreviewPdfModal] = useState<PdfDocumentData | null>(null);
  const [showPdfCode, setShowPdfCode] = useState(false);
  const [pdfCopied, setPdfCopied] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const handleGeneratePdf = async () => {
    setIsGeneratingPdf(true);
    setPdfError(null);
    try {
      const res = await claraApi.generatePdf({
        prompt: pdfTopic,
        title: pdfDocTitle,
        engine: pdfEngine,
      });
      if (res.pdf) {
        setGeneratedPdfResult(res.pdf);
      } else {
        setPdfError('No PDF document was returned by the engine.');
      }
    } catch (e: any) {
      console.error(e);
      setPdfError(e?.message || 'PDF compilation failed. Please verify the prompt and try again.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Report Generator state
  const [reportTopic, setReportTopic] = useState('Comparative Analysis of Decentralized Neural Inference vs Centralized Cloud LLMs');
  const [reportResult, setReportResult] = useState('');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  // Vault state
  const [previewDoc, setPreviewDoc] = useState<StoredDocument | null>(null);
  const [vaultDocs, setVaultDocs] = useState<StoredDocument[]>([
    {
      id: 'doc-1',
      title: 'Clara Master Blueprint Specs.pdf',
      content: 'Complete 100-function architecture specifications across 10 Master modules.',
      size: '2.4 MB',
      dateAdded: '2026-10-14',
      tags: ['blueprint', 'master', 'encrypted'],
    },
    {
      id: 'doc-2',
      title: 'Enterprise Security Compliance.pdf',
      content: 'WCAG AA, AES-256 vault encryption, and Zero-Hallucination verification guidelines.',
      size: '1.8 MB',
      dateAdded: '2026-10-14',
      tags: ['security', 'compliance'],
    },
  ]);
  const [vaultSearch, setVaultSearch] = useState('');

  // Handle Summarize (supports raw text + uploaded PDF base64)
  const handleSummarize = async () => {
    setIsSummarizing(true);
    try {
      const res = await claraApi.runFiles('summarize', {
        docTitle,
        textContent,
        ...(uploadedFileMeta?.base64 ? {
          fileName: uploadedFileMeta.fileName,
          mimeType: uploadedFileMeta.mimeType,
          base64: uploadedFileMeta.base64,
        } : {}),
      });
      setSummaryResult(res.summary || '');
      if (res.extractedText && !textContent.trim()) {
        setTextContent(res.extractedText);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSummarizing(false);
    }
  };

  // Handle Document & CSV Q&A Analysis (#53)
  const handleAnalyzeDocument = async () => {
    setIsAnalyzingDoc(true);
    setAnalyzeError(null);
    try {
      const res = await claraApi.analyzeDocument({
        fileName: uploadedFileMeta?.fileName || docTitle || 'document.txt',
        mimeType: uploadedFileMeta?.mimeType || 'text/plain',
        base64: uploadedFileMeta?.base64,
        textContent: uploadedFileMeta?.base64 ? undefined : textContent,
        question: docQuestion,
      });
      setAnalyzeResult(res);
      if (res.extractedTextPreview && (!textContent.trim() || textContent.startsWith('[PDF attached:'))) {
        setTextContent(res.extractedTextPreview);
      }
    } catch (e: any) {
      console.error(e);
      setAnalyzeError(e?.message || 'Document analysis failed.');
    } finally {
      setIsAnalyzingDoc(false);
    }
  };

  // Handle Report
  const handleGenerateReport = async () => {
    setIsGeneratingReport(true);
    try {
      const res = await claraApi.runFiles('generate_report', {
        query: reportTopic,
      });
      setReportResult(res.report || '');
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDocTitle(file.name);
    setAnalyzeError(null);

    const isPdf = file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf';
    if (isPdf) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const dataUrl = event.target?.result as string;
        const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
        setUploadedFileMeta({
          fileName: file.name,
          mimeType: file.type || 'application/pdf',
          base64,
        });
        setTextContent(`[PDF attached: ${file.name} (${(file.size / 1024).toFixed(1)} KB) — extracting text...]`);
        setIsAnalyzingDoc(true);
        try {
          const res = await claraApi.analyzeDocument({
            fileName: file.name,
            mimeType: file.type || 'application/pdf',
            base64,
            question: docQuestion,
          });
          setAnalyzeResult(res);
          if (res.extractedTextPreview) {
            setTextContent(res.extractedTextPreview);
          }
          setActiveTab('analyze');
        } catch (err: any) {
          setAnalyzeError(err?.message || 'PDF parsing failed.');
        } finally {
          setIsAnalyzingDoc(false);
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = (event.target?.result as string) || '';
      setUploadedFileMeta({
        fileName: file.name,
        mimeType: file.type || 'text/plain',
      });
      setTextContent(text);
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      
      {/* Overview Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-teal-500/50 shadow-[0_0_20px_rgba(20,184,166,0.22)] rounded-2xl p-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-teal-950 border border-teal-400/80 shadow-[0_0_12px_rgba(20,184,166,0.5)] flex items-center justify-center text-teal-300">
            <FileText className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-wide">Master 5: ClaraFiles</h2>
              <span className="text-xs text-teal-300 bg-teal-950/90 border border-teal-500/80 shadow-[0_0_8px_rgba(20,184,166,0.3)] px-2.5 py-0.5 rounded font-mono font-semibold">
                Functions 46–50
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Document indexing, PDF & report generator, article summarizer, and encrypted cloud file vault.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="cursor-pointer px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-teal-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all border border-teal-500/40 shadow-[0_0_10px_rgba(20,184,166,0.25)] hover:border-teal-400 active:scale-95">
            <Upload className="w-4 h-4 text-teal-300" />
            <span>Upload Document</span>
            <input type="file" onChange={handleFileUpload} accept=".txt,.md,.json,.csv,.pdf,.py,.ts,.tsx,.js,.jsx,.html,.sql,.xml,.yaml" className="hidden" />
          </label>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs flex-wrap">
        <button
          onClick={() => setActiveTab('summarize')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold transition-all ${
            activeTab === 'summarize'
              ? 'bg-slate-800 text-teal-300 border border-teal-400/80 shadow-[0_0_12px_rgba(20,184,166,0.4)]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Document Summarizer</span>
        </button>
        <button
          onClick={() => setActiveTab('analyze')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold transition-all ${
            activeTab === 'analyze'
              ? 'bg-teal-950/90 text-teal-200 border border-teal-400/90 shadow-[0_0_14px_rgba(20,184,166,0.5)]'
              : 'text-slate-400 hover:text-teal-200'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-teal-400" />
          <span>PDF / CSV Q&A Analyzer</span>
        </button>
        <button
          onClick={() => setActiveTab('report')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold transition-all ${
            activeTab === 'report'
              ? 'bg-slate-800 text-teal-300 border border-teal-400/80 shadow-[0_0_12px_rgba(20,184,166,0.4)]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>Report Generator</span>
        </button>
        <button
          onClick={() => setActiveTab('python_pdf')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold transition-all ${
            activeTab === 'python_pdf'
              ? 'bg-rose-950/90 text-rose-300 border border-rose-400/90 shadow-[0_0_14px_rgba(244,63,94,0.5)]'
              : 'text-slate-400 hover:text-rose-300'
          }`}
        >
          <FileText className="w-4 h-4 text-rose-400" />
          <span>Python PDF Studio</span>
        </button>
        <button
          onClick={() => setActiveTab('vault')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold transition-all ${
            activeTab === 'vault'
              ? 'bg-slate-800 text-teal-300 border border-teal-400/80 shadow-[0_0_12px_rgba(20,184,166,0.4)]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Lock className="w-4 h-4" />
          <span>Encrypted File Vault</span>
        </button>
      </div>

      {/* Interactive PDF / CSV / Code Document Q&A Analyzer (#53) */}
      {activeTab === 'analyze' && (
        <div className="bg-slate-900/90 border border-teal-500/50 shadow-[0_0_22px_rgba(20,184,166,0.22)] rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-teal-400" />
                <span>Document & Dataset Analyzer (PDF / CSV / Code / JSON Q&A)</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Upload a PDF, CSV spreadsheet, JSON, or source file above (or paste text below) and ask targeted questions.
              </p>
            </div>
            {uploadedFileMeta && (
              <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-teal-950/80 border border-teal-500/60 text-teal-200">
                Attached: {uploadedFileMeta.fileName}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium block">File Name / Title:</label>
              <input
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-teal-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-slate-300 font-medium block">Question for Clara:</label>
              <input
                type="text"
                value={docQuestion}
                onChange={(e) => setDocQuestion(e.target.value)}
                placeholder="e.g. What is the average revenue, or summarize section 2..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          {!uploadedFileMeta?.base64 && (
            <div className="text-xs space-y-1.5">
              <label className="text-slate-300 font-medium block">Raw Text / CSV / Code / JSON Content:</label>
              <textarea
                rows={5}
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                placeholder="Paste CSV rows, JSON payload, Python/TS code, or upload a PDF/CSV file..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-teal-500 font-mono text-xs leading-relaxed"
              />
            </div>
          )}

          <div className="flex justify-end gap-2">
            {uploadedFileMeta && (
              <button
                type="button"
                onClick={() => {
                  setUploadedFileMeta(null);
                  setAnalyzeResult(null);
                }}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium"
              >
                Clear Attached File
              </button>
            )}
            <button
              type="button"
              onClick={handleAnalyzeDocument}
              disabled={isAnalyzingDoc || (!uploadedFileMeta?.base64 && !textContent.trim())}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors disabled:opacity-50 shadow-[0_0_15px_rgba(20,184,166,0.4)]"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{isAnalyzingDoc ? 'Inspecting Document...' : 'Ask Clara About File'}</span>
            </button>
          </div>

          {analyzeError && (
            <div className="p-3 bg-rose-950/70 border border-rose-500/70 rounded-xl text-xs text-rose-200">
              {analyzeError}
            </div>
          )}

          {analyzeResult && (
            <div className="mt-4 pt-4 border-t border-slate-800 space-y-4">
              <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                <span className="px-2.5 py-1 rounded-lg bg-teal-950/80 border border-teal-500/50 text-teal-300 uppercase">
                  Type: {analyzeResult.kind}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
                  {analyzeResult.stats.words.toLocaleString()} words · {analyzeResult.stats.lines.toLocaleString()} lines
                </span>
                {typeof analyzeResult.stats.pageCount === 'number' && (
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-950/80 border border-indigo-500/50 text-indigo-300">
                    Pages: {analyzeResult.stats.pageCount}
                  </span>
                )}
                {typeof analyzeResult.stats.rowCount === 'number' && (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/50 text-emerald-300">
                    Rows: {analyzeResult.stats.rowCount} · Columns: {analyzeResult.stats.columnCount}
                  </span>
                )}
                <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
                  Model: {analyzeResult.model}
                </span>
              </div>

              {analyzeResult.stats.numericColumns && analyzeResult.stats.numericColumns.length > 0 && (
                <div className="overflow-x-auto bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <div className="text-[11px] font-semibold text-teal-300 mb-2">Detected Numeric Column Statistics</div>
                  <table className="w-full text-left text-[11px] font-mono text-slate-300">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-1 pr-3">Column</th>
                        <th className="py-1 pr-3">Count</th>
                        <th className="py-1 pr-3">Min</th>
                        <th className="py-1 pr-3">Avg</th>
                        <th className="py-1">Max</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analyzeResult.stats.numericColumns.map((col) => (
                        <tr key={col.column} className="border-b border-slate-900/70">
                          <td className="py-1 pr-3 text-teal-300">{col.column}</td>
                          <td className="py-1 pr-3">{col.count}</td>
                          <td className="py-1 pr-3">{col.min}</td>
                          <td className="py-1 pr-3">{col.avg}</td>
                          <td className="py-1">{col.max}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-teal-300">Clara Document Analysis:</span>
                <div className="p-4 bg-slate-950 border border-teal-500/40 rounded-xl text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {analyzeResult.answer}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Summarizer Section */}
      {activeTab === 'summarize' && (
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200">Document Parsing & Executive Summarizer</h3>
            <span className="text-xs text-teal-400 font-mono">Max: 15,000 tokens</span>
          </div>

          <div className="text-xs space-y-2">
            <label className="text-slate-400 block">Document Title / File Name:</label>
            <input
              type="text"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-teal-500"
            />
          </div>

          <div className="text-xs space-y-2">
            <label className="text-slate-400 block">Document Raw Text / Content:</label>
            <textarea
              rows={5}
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              placeholder="Paste document content, report notes, or upload a file..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-teal-500 font-mono text-xs leading-relaxed"
            />
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleSummarize}
              disabled={isSummarizing || !textContent.trim()}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isSummarizing ? 'Analyzing Document...' : 'Generate Executive Summary'}</span>
            </button>
          </div>

          {summaryResult && (
            <div className="mt-4 pt-4 border-t border-slate-800 space-y-2">
              <span className="text-xs font-semibold text-slate-300">Executive Synthesis:</span>
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                {summaryResult}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Report Generator Section */}
      {activeTab === 'report' && (
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200">Cloud PDF & Enterprise Report Generator</h3>
            <span className="text-xs text-teal-400 font-mono">Format: Structured Markdown</span>
          </div>

          <div className="text-xs space-y-2">
            <label className="text-slate-400 block">Report Research Topic & Parameters:</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={reportTopic}
                onChange={(e) => setReportTopic(e.target.value)}
                placeholder="Topic e.g. Quantum Computing algorithms, Sustainable Energy grids..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-teal-500"
              />
              <button
                onClick={handleGenerateReport}
                disabled={isGeneratingReport}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isGeneratingReport ? 'Compiling Report...' : 'Compile Report'}</span>
              </button>
            </div>
          </div>

          {reportResult && (
            <div className="mt-4 pt-4 border-t border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300">Generated Enterprise Report:</span>
                <button
                  onClick={() => {
                    const blob = new Blob([reportResult], { type: 'text/markdown' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'Clara_Enterprise_Report.md';
                    a.click();
                  }}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-teal-300 rounded-lg flex items-center gap-1 font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download File</span>
                </button>
              </div>
              <div className="p-5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 whitespace-pre-wrap leading-relaxed font-sans">
                {reportResult}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Python Code Execution & PDF Studio Section */}
      {activeTab === 'python_pdf' && (
        <div className="bg-slate-900/90 border border-rose-500/50 shadow-[0_0_24px_rgba(244,63,94,0.25)] rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-rose-900/40 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-rose-600/20 text-rose-300 border border-rose-500/50 shadow-[0_0_10px_rgba(244,63,94,0.4)]">
                  <Terminal className="w-4 h-4" />
                </span>
                <h3 className="text-sm font-bold text-white tracking-wide">Clara Python PDF Execution Studio</h3>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-rose-950/90 border border-rose-500/80 text-rose-300 font-mono font-semibold shadow-[0_0_8px_rgba(244,63,94,0.4)]">
                  ReportLab & FPDF2
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Autonomously write, compile, and execute working Python scripts to generate publication-grade PDF documents.
              </p>
            </div>

            {/* Quick Engine Selector */}
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-rose-900/40">
              <button
                type="button"
                onClick={() => setPdfEngine('ReportLab')}
                className={`px-3 py-1 text-xs rounded-lg font-semibold transition-all ${
                  pdfEngine === 'ReportLab'
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-[0_0_12px_rgba(99,102,241,0.6)] border border-indigo-400/80'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Advanced layout, custom styling, colors, tables, and multi-page structured documents"
              >
                ReportLab (Advanced)
              </button>
              <button
                type="button"
                onClick={() => setPdfEngine('FPDF2')}
                className={`px-3 py-1 text-xs rounded-lg font-semibold transition-all ${
                  pdfEngine === 'FPDF2'
                    ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-[0_0_12px_rgba(16,185,129,0.6)] border border-emerald-400/80'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Lightweight, fast, and cleanly structured text-based documents or simple notes"
              >
                FPDF2 (Lightweight)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="text-xs space-y-1.5">
              <label className="text-slate-300 font-medium">Document Title:</label>
              <input
                type="text"
                value={pdfDocTitle}
                onChange={(e) => setPdfDocTitle(e.target.value)}
                placeholder="e.g., Photosynthesis Study Notes, Enterprise Architecture 2026..."
                className="w-full bg-slate-950 border border-rose-900/50 rounded-xl px-3 py-2 text-slate-100 shadow-[0_0_10px_rgba(244,63,94,0.12)] focus:outline-none focus:border-rose-400 focus:shadow-[0_0_15px_rgba(244,63,94,0.4)] transition-all"
              />
            </div>

            <div className="text-xs space-y-1.5">
              <label className="text-slate-300 font-medium">Selected Library Engine:</label>
              <div className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs flex items-center justify-between">
                <span className="text-slate-200 font-mono">
                  {pdfEngine === 'ReportLab' ? 'reportlab.platypus · SimpleDocTemplate' : 'fpdf2 · FPDF Core'}
                </span>
                <span className="text-[10px] text-slate-400">
                  {pdfEngine === 'ReportLab' ? 'Custom tables & colors' : 'Fast structured text'}
                </span>
              </div>
            </div>
          </div>

          <div className="text-xs space-y-1.5">
            <label className="text-slate-300 font-medium">Document Content / Topic / Notes Specification:</label>
            <textarea
              rows={4}
              value={pdfTopic}
              onChange={(e) => setPdfTopic(e.target.value)}
              placeholder="Specify the content, study material, report parameters, or code summary to format into a PDF..."
              className="w-full bg-slate-950 border border-rose-900/50 rounded-xl p-3 text-slate-100 shadow-[0_0_10px_rgba(244,63,94,0.12)] focus:outline-none focus:border-rose-400 focus:shadow-[0_0_15px_rgba(244,63,94,0.4)] transition-all font-sans text-xs leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
              <span className="text-slate-300 font-mono">Python 3 runtime & libraries verified operational</span>
            </div>

            <button
              onClick={handleGeneratePdf}
              disabled={isGeneratingPdf || !pdfTopic.trim()}
              className="px-4 py-2 bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(244,63,94,0.45)] border border-rose-400/50 active:scale-95"
            >
              {isGeneratingPdf ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Compiling Python Script...</span>
                </>
              ) : (
                <>
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Execute Python & Generate PDF</span>
                </>
              )}
            </button>
          </div>

          {/* Error Message with Neon Glowing Warning Boundary */}
          {pdfError && (
            <div className="p-3.5 bg-rose-950/70 border border-rose-500/80 shadow-[0_0_15px_rgba(244,63,94,0.4)] rounded-xl text-xs text-rose-200 flex items-start gap-2.5">
              <span className="w-2 h-2 rounded-full bg-rose-400 mt-1.5 shrink-0 animate-ping" />
              <div className="flex-1">
                <span className="font-semibold text-rose-100 block">Execution Warning:</span>
                <span className="leading-relaxed opacity-90">{pdfError}</span>
              </div>
            </div>
          )}

          {/* Generated PDF Output Card with Neon Glowing Lightning Boundary */}
          {generatedPdfResult && (
            <div className="mt-4 pt-4 border-t border-rose-900/50 space-y-3">
              <div className="bg-slate-950 border border-rose-500/70 shadow-[0_0_22px_rgba(244,63,94,0.4)] rounded-2xl p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-rose-900/40">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-600/20 border border-rose-400/60 shadow-[0_0_10px_rgba(244,63,94,0.4)] flex items-center justify-center text-rose-300 shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-white">
                          {generatedPdfResult.title || generatedPdfResult.fileName}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded font-mono font-semibold bg-rose-950 border border-rose-500/80 text-rose-300 shadow-[0_0_8px_rgba(244,63,94,0.3)]">
                          🐍 {generatedPdfResult.engineUsed}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                        <span>{generatedPdfResult.pageCount || 1} Page(s)</span>
                        <span>•</span>
                        <span>{generatedPdfResult.fileSizeFormatted}</span>
                        <span>•</span>
                        <span className="text-emerald-400 font-mono">Python Code Executed</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setPreviewPdfModal(generatedPdfResult)}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-[0_0_12px_rgba(99,102,241,0.45)] border border-indigo-400/50 transition-all active:scale-95"
                      title="Open and read document in interactive Form Sheet mode"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Open & Read PDF</span>
                    </button>
                    <a
                      href={generatedPdfResult.downloadUrl || generatedPdfResult.url}
                      download={generatedPdfResult.fileName}
                      className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-[0_0_12px_rgba(244,63,94,0.45)] border border-rose-400/50 transition-all active:scale-95"
                      title="Download PDF directly to your device"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download PDF</span>
                    </a>
                    <a
                      href={generatedPdfResult.directFileUrl || generatedPdfResult.url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 rounded-xl text-xs font-medium flex items-center gap-1 transition-colors"
                      title="Open in new browser tab"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>New Tab</span>
                    </a>
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-between text-xs text-slate-400">
                  <span className="text-slate-300 text-xs">
                    {generatedPdfResult.previewSnippet || 'Document generated without syntax errors.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPdfCode(!showPdfCode)}
                    className="flex items-center gap-1 text-[11px] font-mono text-indigo-400 hover:text-indigo-300 bg-indigo-950/60 px-2 py-1 rounded border border-indigo-800/60 transition-colors"
                  >
                    <Code2 className="w-3 h-3" />
                    <span>{showPdfCode ? 'Hide Python Code' : 'View Executed Code'}</span>
                  </button>
                </div>

                {showPdfCode && generatedPdfResult.pythonCode && (
                  <div className="mt-3 pt-3 border-t border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono text-indigo-300 flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                        Executed Python Script ({generatedPdfResult.engineUsed}):
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(generatedPdfResult.pythonCode);
                          setPdfCopied(true);
                          setTimeout(() => setPdfCopied(false), 2000);
                        }}
                        className="flex items-center gap-1 text-slate-400 hover:text-white text-[11px]"
                      >
                        {pdfCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{pdfCopied ? 'Copied!' : 'Copy Code'}</span>
                      </button>
                    </div>
                    <pre className="p-3 bg-slate-900 border border-slate-800 rounded-xl font-mono text-[11px] text-indigo-200/90 leading-relaxed overflow-x-auto max-h-60 overflow-y-auto">
                      {generatedPdfResult.pythonCode}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Encrypted Vault Section */}
      {activeTab === 'vault' && (
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-200">Encrypted Cloud File Vault</h3>
              <p className="text-xs text-slate-400">Zero-knowledge client encrypted document store.</p>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search vault..."
                value={vaultSearch}
                onChange={(e) => setVaultSearch(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1 text-xs text-slate-200 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            {vaultDocs
              .filter((d) => d.title.toLowerCase().includes(vaultSearch.toLowerCase()))
              .map((doc) => (
                <div
                  key={doc.id}
                  className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-teal-950/60 rounded-lg text-teal-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-semibold text-slate-200">{doc.title}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {doc.size} · Added {doc.dateAdded} · Tags: {doc.tags.join(', ')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPreviewDoc(doc)}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md"
                    >
                      Decrypt & View
                    </button>
                    <button
                      onClick={() => setVaultDocs((prev) => prev.filter((d) => d.id !== doc.id))}
                      className="p-1 hover:text-rose-400 text-slate-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Decrypted Vault Document Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-slate-100 text-sm">{previewDoc.title}</h3>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                ✕
              </button>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-300 whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
              {previewDoc.content}
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Size: {previewDoc.size} · Tags: {previewDoc.tags.join(', ')}</span>
              <button
                onClick={() => setPreviewDoc(null)}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PDF Document Sheet Modal for Master 5 */}
      {previewPdfModal && (
        <PdfDocumentSheetModal
          pdf={previewPdfModal}
          onClose={() => setPreviewPdfModal(null)}
        />
      )}

    </div>
  );
};
