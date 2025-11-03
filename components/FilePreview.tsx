"use client";

interface FilePreviewProps {
  file: File;
  extractedText?: string;
  onRemove: () => void;
}

export default function FilePreview({
  file,
  extractedText,
  onRemove,
}: FilePreviewProps) {
  return (
    <div className="border border-gray-300 dark:border-gray-700 rounded-lg p-4">
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="font-semibold text-sm">{file.name}</p>
          <p className="text-xs text-gray-500">
            {(file.size / 1024).toFixed(1)} KB
          </p>
        </div>
        <button
          onClick={onRemove}
          className="text-red-600 hover:text-red-800 text-sm"
        >
          Remove
        </button>
      </div>
      {extractedText && (
        <div className="mt-2 max-h-32 overflow-auto text-xs bg-gray-50 dark:bg-gray-900 p-2 rounded">
          <p className="font-semibold mb-1">Extracted text:</p>
          <p className="whitespace-pre-wrap line-clamp-3">
            {extractedText.substring(0, 300)}
            {extractedText.length > 300 && "..."}
          </p>
        </div>
      )}
    </div>
  );
}

