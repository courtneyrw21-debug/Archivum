import React, { useState } from 'react';
import { Manuscript } from '../types';
import { X, Copy, Check, Download, FileText, Share2 } from 'lucide-react';

interface ExportModalProps {
  manuscript: Manuscript;
  isOpen: boolean;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  manuscript,
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [exportFormat, setExportFormat] = useState<'markdown' | 'bibtex' | 'json'>('markdown');

  if (!isOpen) return null;

  const generateContent = () => {
    switch (exportFormat) {
      case 'bibtex':
        return `@manuscript{${manuscript.id},
  title = {${manuscript.title}},
  shelfmark = {${manuscript.shelfmark}},
  repository = {${manuscript.repository}},
  url = {${manuscript.repositoryUrl}},
  date = {${manuscript.date}},
  origin = {${manuscript.origin}},
  language = {${manuscript.language}},
  script = {${manuscript.scriptType}},
  ocr_accuracy = {${manuscript.ocrAccuracy}%},
  notes = {${manuscript.curatorNotes}}
}`;
      case 'json':
        return JSON.stringify(manuscript, null, 2);
      case 'markdown':
      default:
        return `# Research Dossier: ${manuscript.title}

- **Shelfmark**: ${manuscript.shelfmark}
- **Repository**: [${manuscript.repository}](${manuscript.repositoryUrl})
- **Date**: ${manuscript.date}
- **Provenance / Origin**: ${manuscript.origin}
- **Language / Script**: ${manuscript.language} (${manuscript.scriptType})
- **OCR Accuracy**: ${manuscript.ocrAccuracy}%
- **Citation**: ${manuscript.bibCitation}

## Transcription & Translation
${manuscript.originalText.map((t, idx) => `${idx + 1}. **Original**: ${t}\n   **Translation**: ${manuscript.englishTranslation[idx]}`).join('\n\n')}

## Paleographical & Accessibility Notes
${manuscript.description}
${manuscript.curatorNotes}
`;
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateContent());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const content = generateContent();
    const extension = exportFormat === 'json' ? 'json' : exportFormat === 'bibtex' ? 'bib' : 'md';
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${manuscript.id}-findings.${extension}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      id="export-findings-modal"
      className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div className="vatican-panel-bg rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-200/70 flex items-center justify-between bg-white/50 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-indigo-600 ring-2 ring-indigo-200"></div>
            <h3 className="font-semibold text-slate-900 text-sm">
              Export Research Dossier ({manuscript.shelfmark})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-black/5 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Tabs */}
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex gap-1.5 p-1 bg-slate-100/80 backdrop-blur-xs rounded-xl border border-slate-200/50">
              <button
                onClick={() => setExportFormat('markdown')}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                  exportFormat === 'markdown'
                    ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Markdown
              </button>
              <button
                onClick={() => setExportFormat('bibtex')}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                  exportFormat === 'bibtex'
                    ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                BibTeX
              </button>
              <button
                onClick={() => setExportFormat('json')}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                  exportFormat === 'json'
                    ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                JSON
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200/80 bg-white/80 backdrop-blur-xs text-slate-700 hover:bg-white shadow-2xs transition-all cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>

          <pre className="bg-slate-50/80 backdrop-blur-xs border border-slate-200/80 rounded-xl p-4 text-xs font-mono text-slate-700 max-h-72 overflow-y-auto whitespace-pre-wrap shadow-inner">
            {generateContent()}
          </pre>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50/80 backdrop-blur-sm border-t border-slate-200/70 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white/80 backdrop-blur-xs border border-slate-200 text-slate-700 rounded-lg text-xs font-medium hover:bg-white transition-all shadow-2xs cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
