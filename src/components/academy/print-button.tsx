"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-sm border border-gold-core px-5 py-2.5 text-sm text-gold-highlight transition-colors hover:bg-gold-core hover:text-black"
    >
      Print or save as PDF
    </button>
  );
}
