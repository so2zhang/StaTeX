"use client";

interface LatexPreviewProps {
  latex: string;
  onCopy: () => void;
}

export default function LatexPreview({ latex, onCopy }: LatexPreviewProps) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-sm font-semibold">Copy-paste-ready LaTeX code</label>
        <button
          onClick={onCopy}
          className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded text-sm"
        >
          Copy to Clipboard
        </button>
      </div>
      <textarea
        readOnly
        value={latex}
        className="w-full h-64 font-mono text-xs bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded p-4 resize-none"
        placeholder="LaTeX code will appear here..."
      />
    </div>
  );
}

