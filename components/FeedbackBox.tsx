"use client";

import { useState } from "react";

interface FeedbackBoxProps {
  onSubmit: (feedback: string) => void;
  isLoading?: boolean;
}

export default function FeedbackBox({ onSubmit, isLoading }: FeedbackBoxProps) {
  const [feedback, setFeedback] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback.trim()) {
      onSubmit(feedback);
      setFeedback("");
    }
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold">
        Provide feedback to improve formatting
      </label>
      <textarea
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        placeholder="Examples: Don't use \boxed for answers. Make problem headers bold."
        className="w-full h-24 text-sm border border-gray-300 dark:border-gray-700 rounded p-2 resize-none"
      />
      <button
        type="submit"
        onClick={handleSubmit}
        disabled={isLoading || !feedback.trim()}
        className="bg-gray-700 hover:bg-gray-600 disabled:bg-gray-400 text-white px-4 py-2 rounded text-sm"
      >
        {isLoading ? "Submitting..." : "Submit"}
      </button>
    </div>
  );
}

