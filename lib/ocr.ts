// OCR and PDF parsing helpers

import { createWorker } from "tesseract.js";

// Lazy load pdfjs-dist only when needed (dynamic import)
let pdfjsLib: any = null;
async function loadPdfJs() {
  if (!pdfjsLib) {
    pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");
    if (typeof window !== "undefined") {
      // @ts-ignore - GlobalWorkerOptions exists at runtime
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
    }
  }
  return pdfjsLib;
}

/**
 * Extract text from an image using Tesseract.js
 */
export async function ocrImage(file: File): Promise<string> {
  const worker = await createWorker("eng", 1, {
    logger: (m) => {
      if (m.status === "recognizing text") {
        // Progress updates available if needed
      }
    },
  });

  try {
    const { data } = await worker.recognize(file);
    await worker.terminate();
    return data.text;
  } catch (error) {
    await worker.terminate();
    console.error("OCR error:", error);
    throw new Error("Failed to extract text from image");
  }
}

/**
 * Extract text from a PDF file using PDF.js
 */
export async function extractPdfText(file: File): Promise<string> {
  try {
    const pdfjs = await loadPdfJs();
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;

    let fullText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(" ");
      fullText += `\n--- Page ${i} ---\n${pageText}`;
    }

    return fullText;
  } catch (error) {
    console.error("PDF extraction error:", error);
    throw new Error("Failed to extract text from PDF");
  }
}

/**
 * Extract text from a PDF that may contain images (using OCR on images)
 */
export async function extractPdfWithOCR(file: File): Promise<string> {
  try {
    const pdfjs = await loadPdfJs();
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;

    let fullText = "";
    const worker = await createWorker("eng", 1);

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(" ");

      fullText += `\n--- Page ${i} ---\n${pageText}`;

      // If page has no text, try OCR on rendered canvas
      if (!pageText.trim()) {
        const viewport = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d")!;
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        await page.render({ canvasContext: context, viewport }).promise;
        const { data } = await worker.recognize(canvas);
        fullText += `\n[OCR from image]\n${data.text}`;
      }
    }

    await worker.terminate();
    return fullText;
  } catch (error) {
    console.error("PDF+OCR extraction error:", error);
    throw new Error("Failed to extract text from PDF");
  }
}

/**
 * Smart text extraction based on file type
 */
export async function extractText(file: File): Promise<string> {
  const type = file.type;
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (type === "application/pdf" || extension === "pdf") {
    return await extractPdfWithOCR(file);
  } else if (
    type.startsWith("image/") ||
    ["jpg", "jpeg", "png", "gif", "bmp"].includes(extension || "")
  ) {
    return await ocrImage(file);
  } else if (type === "text/plain") {
    return await file.text();
  } else {
    throw new Error(`Unsupported file type: ${type}`);
  }
}

