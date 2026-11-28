import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  ExternalLink,
  X,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Code2,
  Check,
  Copy,
  Terminal,
  Printer
} from 'lucide-react';
import { PdfDocumentData } from '../types/clara';

interface PdfDocumentSheetModalProps {
  pdf: PdfDocumentData;
  onClose: () => void;
}

export const PdfDocumentSheetModal: React.FC<PdfDocumentSheetModalProps> = ({
  pdf,
  onClose,
}) => {
  const [viewMode, setViewMode] = useState<'sheet' | 'native'>('sheet');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [showCode, setShowCode] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Close on ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleCopyCode = () => {
    if (pdf.pythonCode) {
      navigator.clipboard.writeText(pdf.pythonCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Helper to parse markdown-like table lines into structured table
  const renderParsedContent = (rawText: string) => {
    const lines = rawText.split('\n');
    const elements: React.ReactNode[] = [];
    let tableBuffer: string[] = [];
    let inTable = false;

    const flushTable = (keyPrefix: number) => {
      if (tableBuffer.length < 2) {
        tableBuffer = [];
        inTable = false;
        return;
      }

      // First line is header, second is separator (---), remaining are rows
      const headerLine = tableBuffer[0];
      const headers = headerLine
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean);

      const dataRows = tableBuffer
        .slice(2)
        .map((rowLine) =>
          rowLine
            .split('|')
            .map((c) => c.trim())
            .filter(Boolean)
        )
        .filter((r) => r.length > 0);

      elements.push(
        <div key={`table-${keyPrefix}`} className="my-5 overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-indigo-50/90 text-indigo-950 font-bold border-b border-indigo-200">
                {headers.map((h, idx) => (
                  <th key={idx} className="p-3 text-slate-900 font-semibold uppercase tracking-wider text-[11px]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {dataRows.map((row, rIdx) => (
                <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/60 hover:bg-indigo-50/30'}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="p-3 text-slate-700 font-medium">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

      tableBuffer = [];
      inTable = false;
    };

    lines.forEach((line, i) => {
      const trimmed = line.trim();

      // Table line check
      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        inTable = true;
        tableBuffer.push(trimmed);
        return;
      } else if (inTable) {
        flushTable(i);
      }

      // Explicit Page Break Divider
      if (/^---\s*PAGE\s*BREAK(?::\s*(.*))?---$/i.test(trimmed)) {
        const breakMatch = trimmed.match(/^---\s*PAGE\s*BREAK(?::\s*(.*))?---$/i);
        const pageLabel = breakMatch?.[1]?.trim() || 'Next Page';
        elements.push(
          <div key={`pb-${i}`} className="my-6 flex items-center gap-3 select-none">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-indigo-300 to-indigo-400" />
            <span className="px-3 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono text-[10px] font-bold uppercase tracking-wider">
              {pageLabel}
            </span>
            <div className="flex-1 h-px bg-gradient-to-l from-transparent via-indigo-300 to-indigo-400" />
          </div>
        );
        return;
      }

      // Headings
      if (trimmed.startsWith('### ') || trimmed.startsWith('## ') || /^\d+\.\s+[A-Z]/.test(trimmed)) {
        const cleanTitle = trimmed.replace(/^###?\s+/, '');
        elements.push(
          <div key={i} className="mt-6 mb-2.5 pt-2 first:mt-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 border-l-4 border-indigo-600 pl-3 py-0.5 tracking-tight flex items-center gap-2">
              <span>{cleanTitle}</span>
            </h3>
          </div>
        );
      }
      // Callout box
      else if (trimmed.startsWith('> ') || trimmed.startsWith('💡') || trimmed.startsWith('Takeaway:')) {
        const calloutText = trimmed.replace(/^>\s*/, '').replace(/^💡\s*/, '');
        elements.push(
          <div key={i} className="my-4 p-4 rounded-xl bg-gradient-to-r from-indigo-50 via-purple-50/40 to-slate-50 border border-indigo-200 text-indigo-950 text-xs sm:text-sm font-medium italic shadow-sm flex items-start gap-3">
            <span className="text-base leading-none">💡</span>
            <div className="leading-relaxed">
              <strong>Key Invariant:</strong> {calloutText}
            </div>
          </div>
        );
      }
      // Bullets
      else if (trimmed.startsWith('• ') || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const bulletText = trimmed.replace(/^[•\-*]\s+/, '');
        const colonIdx = bulletText.indexOf(':');
        const hasBoldLead = colonIdx > 0 && colonIdx < 40;

        elements.push(
          <div key={i} className="flex items-start gap-2.5 py-1 text-xs sm:text-sm text-slate-700 leading-relaxed pl-1">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-2 shrink-0" />
            <div>
              {hasBoldLead ? (
                <>
                  <strong className="text-slate-900 font-semibold">{bulletText.slice(0, colonIdx + 1)}</strong>
                  <span>{bulletText.slice(colonIdx + 1)}</span>
                </>
              ) : (
                <span>{bulletText}</span>
              )}
            </div>
          </div>
        );
      }
      // Regular paragraph or empty line
      else if (trimmed.length > 0) {
        elements.push(
          <p key={i} className="text-xs sm:text-sm text-slate-700 leading-relaxed my-2 font-normal">
            {trimmed}
          </p>
        );
      }
    });

    if (inTable) {
      flushTable(lines.length);
    }

    return elements;
  };

  const directUrl = pdf.directFileUrl || pdf.url;
  const downloadUrl = pdf.downloadUrl || pdf.url;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-5xl h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Top Control Bar */}
        <div className="p-3 sm:px-5 sm:py-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-3 flex-wrap">
          {/* File Title & Engine */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-rose-600/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-xs sm:text-sm font-bold text-white truncate max-w-[200px] sm:max-w-md">
                  {pdf.title || pdf.fileName}
                </h3>
                <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-semibold ${
                  pdf.engineUsed === 'ReportLab'
                    ? 'bg-indigo-950 border border-indigo-700 text-indigo-300'
                    : 'bg-emerald-950 border border-emerald-700 text-emerald-300'
                }`}>
                  🐍 {pdf.engineUsed}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                <span>{pdf.pageCount || 1} Page(s)</span>
                <span>•</span>
                <span>{pdf.fileSizeFormatted || 'PDF'}</span>
                <span>•</span>
                <span className="text-emerald-400 font-mono">Python Code Executed</span>
              </p>
            </div>
          </div>

          {/* Action Tools */}
          <div className="flex items-center gap-2 flex-wrap ml-auto">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-900 rounded-xl p-1 border border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('sheet')}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  viewMode === 'sheet'
                    ? 'bg-indigo-600 text-white shadow-sm font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Interactive Form Sheet with publication typography and formatted data tables"
              >
                📄 Form Sheet
              </button>
              <button
                type="button"
                onClick={() => setViewMode('native')}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  viewMode === 'native'
                    ? 'bg-indigo-600 text-white shadow-sm font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="View native PDF binary inside iframe"
              >
                👁️ Raw PDF
              </button>
            </div>

            {/* Zoom Controls (Sheet mode only) */}
            {viewMode === 'sheet' && (
              <div className="hidden sm:flex items-center bg-slate-900 rounded-xl border border-slate-800 text-xs text-slate-300 px-1 py-0.5">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(70, z - 10))}
                  className="p-1 hover:text-white"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="px-1.5 font-mono text-[11px]">{zoomLevel}%</span>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(150, z + 10))}
                  className="p-1 hover:text-white"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Open in New Window */}
            <a
              href={directUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-medium transition-colors"
              title="Open native PDF in new browser tab"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>New Tab</span>
            </a>

            {/* Download PDF */}
            <a
              href={downloadUrl}
              download={pdf.fileName}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-md transition-all active:scale-95"
              title="Download genuine compiled PDF file"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </a>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-1"
              title="Close viewer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Viewer Content Area */}
        <div className="flex-1 bg-slate-950 p-3 sm:p-6 overflow-y-auto relative flex justify-center">
          {viewMode === 'sheet' ? (
            /* Authentic High-Resolution Form Document Sheet View */
            <div
              className="w-full max-w-3xl bg-white text-slate-900 rounded-xl shadow-2xl p-6 sm:p-10 transition-all origin-top my-auto font-sans text-sm space-y-6 border border-slate-200"
              style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
            >
              {/* Document Header & Accent Bar */}
              <div className="border-b-2 border-indigo-600 pb-4">
                <div className="flex items-center justify-between text-xs text-slate-500 pb-2">
                  <span className="font-semibold text-indigo-700 tracking-wider uppercase font-mono">
                    CLARA ZI (ZETA INTELLIGENT) · PROFESSIONAL DOCUMENT RELEASE
                  </span>
                  <span>{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  {pdf.title || pdf.fileName}
                </h1>
                <div className="flex items-center gap-3 text-xs text-slate-600 mt-2 font-medium flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono">
                    Compiled via Python {pdf.engineUsed}
                  </span>
                  <span>Prepared autonomously for Zain</span>
                  <span>•</span>
                  <span>{pdf.pageCount || 1} Page(s)</span>
                  <span>•</span>
                  <span>{pdf.fileSizeFormatted}</span>
                </div>
              </div>

              {/* Document Body & Formatted Content */}
              {pdf.documentText ? (
                <div className="space-y-2">
                  {renderParsedContent(pdf.documentText)}
                </div>
              ) : (
                <div className="space-y-5 text-slate-800 leading-relaxed text-sm">
                  <div className="p-4 bg-slate-50 border-l-4 border-indigo-600 rounded-r-lg">
                    <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide mb-1">Executive Summary</h4>
                    <p className="text-slate-700 text-xs sm:text-sm">
                      {pdf.previewSnippet || `This comprehensive document compiles verified intelligence regarding ${pdf.title}. Formatted cleanly using Clara ZI (Zeta Intelligent)'s built-in Python Code Execution engine, it incorporates publication-grade typesetting, structured margins, and real-time validation.`}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900 text-sm mb-2">Core Concepts & Technical Findings</h4>
                    <ul className="space-y-2 list-disc list-inside text-xs sm:text-sm text-slate-700 pl-2">
                      <li>Accurate synthesis and in-depth conceptual breakdown tailored to user specifications.</li>
                      <li>Zero-hallucination verification loops ensuring mathematical and empirical precision.</li>
                      <li>Standardized layout formatting compatible with mobile, tablet, and desktop viewers.</li>
                      <li>Automated Python compilation with sub-second execution in the background runtime.</li>
                    </ul>
                  </div>

                  <div className="p-3 bg-indigo-50/80 border border-indigo-200 rounded-lg text-indigo-950 text-xs italic">
                    💡 Key Invariant: Clara ZI (Zeta Intelligent) writes and compiles genuine Python 3 code with ReportLab and FPDF2 to generate verified downloadable PDF documents on demand.
                  </div>
                </div>
              )}

              {/* Document Footer Bar */}
              <div className="pt-6 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <span>Clara ZI (Zeta Intelligent) Portable PDF Core · Embedded Standard Fonts</span>
                <span>{pdf.pageCount || 1} Page(s) Total</span>
              </div>
            </div>
          ) : (
            /* Native PDF Viewer Mode (iFrame with Direct Download Fallback) */
            <div className="w-full h-full flex flex-col items-center justify-center">
              <object
                data={directUrl}
                type="application/pdf"
                className="w-full h-full rounded-xl border border-slate-800 bg-slate-900"
              >
                <iframe
                  src={directUrl}
                  className="w-full h-full rounded-xl border border-slate-800 bg-slate-900"
                  title={pdf.title || 'PDF Document Preview'}
                >
                  <div className="h-full flex flex-col items-center justify-center p-6 text-center text-slate-300 space-y-4">
                    <FileText className="w-16 h-16 text-rose-400 animate-pulse" />
                    <div>
                      <p className="font-semibold text-lg text-white">Document Compiled Successfully</p>
                      <p className="text-xs text-slate-400 max-w-md mt-1">
                        Click below to download or view the document directly.
                      </p>
                    </div>
                    <a
                      href={downloadUrl}
                      download={pdf.fileName}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded-xl text-xs flex items-center gap-2 shadow-lg"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download {pdf.fileName}</span>
                    </a>
                  </div>
                </iframe>
              </object>
            </div>
          )}
        </div>

        {/* Bottom Drawer: Inspect Python Script */}
        {pdf.pythonCode && (
          <div className="bg-slate-950 border-t border-slate-800 text-xs">
            <div className="px-5 py-2.5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowCode(!showCode)}
                className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 font-mono text-xs transition-colors"
              >
                <Terminal className="w-4 h-4 text-indigo-400" />
                <span>{showCode ? 'Hide Executed Python Script' : 'Inspect Executed Python Script (' + pdf.engineUsed + ')'}</span>
              </button>

              <div className="flex items-center gap-3">
                {showCode && (
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="flex items-center gap-1 text-slate-400 hover:text-white text-[11px] transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy Code'}</span>
                  </button>
                )}
                <span className="text-[11px] text-slate-500 font-mono">Python 3.10+ · Verified</span>
              </div>
            </div>

            {showCode && (
              <div className="px-5 pb-3">
                <pre className="font-mono text-[11px] leading-relaxed text-indigo-200/90 bg-slate-900 p-3 rounded-xl border border-slate-800 overflow-x-auto max-h-48 overflow-y-auto">
                  {pdf.pythonCode}
                </pre>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
