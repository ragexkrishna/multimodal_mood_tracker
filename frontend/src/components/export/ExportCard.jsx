import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import ExportModal from './ExportModal';
import { Download, ShieldCheck } from 'lucide-react';

export default function ExportCard() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <Card>
        <div className="flex items-center gap-2.5 mb-3 border-b border-[var(--border)] pb-3">
          <Download className="w-4 h-4 text-[var(--primary)]" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Data Export & Reports</h3>
        </div>

        <p className="text-xs text-[var(--muted-foreground)] mb-4 leading-relaxed">
          Generate a personal report for yourself or a healthcare practitioner. Data remains on your device.
        </p>

        <div className="p-3 bg-[var(--surface-elevated)] border border-[var(--border)] rounded-xl mb-4 flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
          <ShieldCheck className="w-4 h-4 text-[var(--primary)] shrink-0" />
          <span>Journal content is excluded by default to protect privacy.</span>
        </div>

        <Button variant="secondary" size="sm" icon={Download} onClick={() => setModalOpen(true)}>
          Export Reflections & Reports
        </Button>
      </Card>

      <ExportModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
