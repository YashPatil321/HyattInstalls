'use client';

import { Printer } from 'lucide-react';

export default function PrintButton() {
  return (
    <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[13.5px] text-ink-2 hover:text-ink">
      <Printer className="h-4 w-4" /> Print / PDF
    </button>
  );
}
