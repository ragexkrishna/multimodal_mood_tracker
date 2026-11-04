import React, { useState } from 'react';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import WaveGraphic from '../ui/WaveGraphic';
import { Download, FileText, Database, ShieldCheck, X, Printer } from 'lucide-react';

export default function ExportModal({ isOpen = false, onClose }) {
  const [format, setFormat] = useState('pdf');
  const [includeJournal, setIncludeJournal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isOpen) return null;

  const handleExport = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      if (format === 'pdf') {
        window.print();
      } else {
        const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
          JSON.stringify({
            exportedAt: new Date().toISOString(),
            user: 'Krishna Shah',
            averageMood: 'Calm & Balanced (7.8/10)',
            rhythmDaysLogged: 7,
            journalEntriesCount: 3,
            disclaimer: 'This is an AI estimate, not a medical diagnosis.',
          })
        )}`;
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute('href', jsonString);
        downloadAnchor.setAttribute('download', `mindful-reflections-${new Date().toISOString().slice(0, 10)}.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
      }
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
          <div>
            <h3 className="text-lg font-semibold text-[var(--foreground)]">Your Reflections, Summarized</h3>
            <p className="text-xs text-[var(--muted-foreground)]">Export your emotional journey record</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-elevated)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Privacy Framing Notice */}
        <div className="p-3 bg-[var(--surface-elevated)] border border-[var(--border)] rounded-xl flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
          <div className="text-xs text-[var(--muted-foreground)] leading-relaxed">
            <strong className="text-[var(--foreground)] font-semibold block">Privacy First:</strong> Your data stays on-device. Raw journal text is excluded by default unless explicitly enabled.
          </div>
        </div>

        {/* Format Selection */}
        <div className="space-y-3">
          <label className="text-xs font-semibold text-[var(--foreground)] block">Export Format</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormat('pdf')}
              className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                format === 'pdf'
                  ? 'bg-[var(--secondary)]/30 border-[var(--primary)] text-[var(--foreground)] font-semibold'
                  : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--muted-foreground)]'
              }`}
            >
              <FileText className="w-4 h-4 text-[var(--primary)]" />
              <div className="text-left">
                <div className="text-xs">Branded Report (PDF)</div>
                <div className="text-[10px] opacity-80">Ideal for therapists</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFormat('csv')}
              className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                format === 'csv'
                  ? 'bg-[var(--secondary)]/30 border-[var(--primary)] text-[var(--foreground)] font-semibold'
                  : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--muted-foreground)]'
              }`}
            >
              <Database className="w-4 h-4 text-[var(--primary)]" />
              <div className="text-left">
                <div className="text-xs">Raw Data (JSON/CSV)</div>
                <div className="text-[10px] opacity-80">Data portability</div>
              </div>
            </button>
          </div>
        </div>

        {/* Option Checkbox */}
        <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
          <div>
            <div className="text-xs font-semibold text-[var(--foreground)]">Include Full Journal Text</div>
            <div className="text-[11px] text-[var(--muted-foreground)]">Default is metadata & counts only</div>
          </div>
          <input
            type="checkbox"
            checked={includeJournal}
            onChange={(e) => setIncludeJournal(e.target.checked)}
            className="w-4 h-4 accent-[var(--primary)]"
          />
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" icon={format === 'pdf' ? Printer : Download} onClick={handleExport} disabled={isGenerating}>
            {isGenerating ? 'Preparing Report...' : format === 'pdf' ? 'Print / Save PDF' : 'Download JSON'}
          </Button>
        </div>
      </div>
    </div>
  );
}
