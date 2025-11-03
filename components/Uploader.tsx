"use client";

import { useState, useCallback } from "react";

interface UploaderProps {
  label: string;
  description: string;
  accept?: string;
  onFileSelect: (file: File) => void;
  onError?: (error: string) => void;
}

export default function Uploader({
  label,
  description,
  accept,
  onFileSelect,
  onError,
}: UploaderProps) {
  const [dragging, setDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) {
        onFileSelect(file);
      }
    },
    [onFileSelect]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onFileSelect(file);
      }
    },
    [onFileSelect]
  );

  const handleClick = useCallback(() => {
    document.getElementById(`file-input-${label}`)?.click();
  }, [label]);

  return (
    <div
      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
        dragging
          ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
          : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <input
        id={`file-input-${label}`}
        type="file"
        accept={accept}
        className="hidden"
        onChange={handleFileInput}
      />
      <p className="text-gray-600 dark:text-gray-400 mb-2">
        Drag and drop files here, or{" "}
        <span className="text-blue-600 dark:text-blue-400 font-semibold">
          browse
        </span>
      </p>
      <p className="text-sm text-gray-500 dark:text-gray-500">
        {description}
      </p>
    </div>
  );
}

