"use client";

import { useState } from "react";
import Uploader from "@/components/Uploader";
import FilePreview from "@/components/FilePreview";
import LatexPreview from "@/components/LatexPreview";
import FeedbackBox from "@/components/FeedbackBox";

interface UploadedFile {
  file: File;
  extractedText?: string;
}

export default function Home() {
  const [referenceFiles, setReferenceFiles] = useState<UploadedFile[]>([]);
  const [assignmentFiles, setAssignmentFiles] = useState<UploadedFile[]>([]);
  const [generatedLaTeX, setGeneratedLaTeX] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleReferenceUpload = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("fileType", "reference");

    try {
      const response = await fetch("/api/ingest", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      
      if (data.success) {
        setReferenceFiles([
          ...referenceFiles,
          { file, extractedText: data.extractedText },
        ]);
      }
    } catch (error) {
      console.error("Upload error:", error);
    }
  };

  const handleAssignmentUpload = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("fileType", "assignment");

    try {
      const response = await fetch("/api/ingest", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      
      if (data.success) {
        setAssignmentFiles([
          ...assignmentFiles,
          { file, extractedText: data.extractedText },
        ]);
      }
    } catch (error) {
      console.error("Upload error:", error);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGeneratedLaTeX("");

    try {
      // Step 1: Extract style from references
      let styleProfile = null;
      if (referenceFiles.length > 0) {
        const combinedText = referenceFiles
          .map((f) => f.extractedText)
          .join("\n\n---\n\n");
        
        const styleRes = await fetch("/api/style", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: combinedText }),
        });
        const styleData = await styleRes.json();
        styleProfile = styleData.styleProfile;
      } else {
        // Use default style
        const defaultStyleRes = await fetch("/api/style");
        const defaultStyle = await defaultStyleRes.json();
        styleProfile = defaultStyle.styleProfile || null;
      }

      // Step 2: Solve problems
      const assignmentText = assignmentFiles
        .map((f) => f.extractedText)
        .join("\n\n");
      
      const solveRes = await fetch("/api/solve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problemText: assignmentText }),
      });
      const solveData = await solveRes.json();
      const csr = solveData.csr;

      // Step 3: Synthesize LaTeX
      const synthRes = await fetch("/api/synth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          csr,
          styleProfile,
          format: "Standalone",
        }),
      });
      const synthData = await synthRes.json();
      setGeneratedLaTeX(synthData.latex.content);
    } catch (error) {
      console.error("Generation error:", error);
      setGeneratedLaTeX("Error generating LaTeX. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyLatex = () => {
    navigator.clipboard.writeText(generatedLaTeX);
  };

  const handleFeedbackSubmit = async (feedback: string) => {
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feedbackText: feedback }),
      });
    } catch (error) {
      console.error("Feedback error:", error);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">StatTeX Converter</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Automatically convert statistics problem set solutions into LaTeX documents
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Input and Actions */}
          <div className="space-y-6">
            {/* Upload Reference Materials */}
            <section className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">
                Upload Reference Materials
              </h2>
              <Uploader
                label="Reference"
                description="Past problem set solutions (PDF, LaTeX files) • Custom theorem wordbank/reference sheet"
                accept=".pdf,.tex,.txt"
                onFileSelect={handleReferenceUpload}
              />
              {referenceFiles.length > 0 && (
                <div className="mt-4 space-y-2">
                  {referenceFiles.map((file, idx) => (
                    <FilePreview
                      key={idx}
                      file={file.file}
                      extractedText={file.extractedText}
                      onRemove={() =>
                        setReferenceFiles(referenceFiles.filter((_, i) => i !== idx))
                      }
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Upload Current Assignment */}
            <section className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">
                Upload Current Assignment
              </h2>
              <Uploader
                label="Assignment"
                description="New problem set (PDF, images, plain text) • Solution work (handwritten notes, tablet screenshots, photos of work-in-progress)"
                accept=".pdf,.jpg,.jpeg,.png,.txt"
                onFileSelect={handleAssignmentUpload}
              />
              {assignmentFiles.length > 0 && (
                <div className="mt-4 space-y-2">
                  {assignmentFiles.map((file, idx) => (
                    <FilePreview
                      key={idx}
                      file={file.file}
                      extractedText={file.extractedText}
                      onRemove={() =>
                        setAssignmentFiles(assignmentFiles.filter((_, i) => i !== idx))
                      }
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={
                isGenerating || assignmentFiles.length === 0
              }
              className="w-full bg-gray-900 hover:bg-gray-800 disabled:bg-gray-400 text-white font-semibold py-4 px-6 rounded-lg shadow-lg transition-colors"
            >
              {isGenerating ? "Generating..." : "Generate LaTeX Solution"}
            </button>
          </div>

          {/* Right Column: Style, Preferences, and Output */}
          <div className="space-y-6">
            {/* Style & Preferences */}
            <section className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Style & Preferences</h2>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Match past style</span>
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Detail level</span>
                  <select className="border border-gray-300 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-900">
                    <option>Standard</option>
                    <option>Concise</option>
                    <option>Very Thorough</option>
                  </select>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Theorem citation</span>
                  <select className="border border-gray-300 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-900">
                    <option>Enabled</option>
                    <option>Disabled</option>
                  </select>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Output format</span>
                  <select className="border border-gray-300 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-900">
                    <option>Standalone document</option>
                    <option>Body only</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Review and Provide Feedback */}
            <section className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">
                Review, Provide Feedback, and Export
              </h2>
              {generatedLaTeX ? (
                <LatexPreview
                  latex={generatedLaTeX}
                  onCopy={handleCopyLatex}
                />
              ) : (
                <textarea
                  readOnly
                  value="code-Via CSD overfear"
                  className="w-full h-64 font-mono text-xs bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded p-4 resize-none"
                />
              )}
              <div className="mt-4">
                <FeedbackBox onSubmit={handleFeedbackSubmit} isLoading={false} />
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
