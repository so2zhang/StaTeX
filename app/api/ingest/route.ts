// API route: Upload and ingest files

import { NextRequest, NextResponse } from "next/server";
import { uploadFile } from "@/lib/blob";
import { extractText } from "@/lib/ocr";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const userId = formData.get("userId") as string || "demo_user";
    const fileType = formData.get("fileType") as string || "unknown";

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Upload to Blob storage
    const blob = await uploadFile(file, `users/${userId}/${fileType}/${file.name}`);

    // Extract text content
    let extractedText = "";
    try {
      extractedText = await extractText(file);
    } catch (error) {
      console.error("Text extraction failed:", error);
      // Continue without extracted text
    }

    return NextResponse.json({
      success: true,
      blob: {
        url: blob.url,
        pathname: blob.pathname,
        contentType: blob.contentType,
      },
      extractedText,
    });
  } catch (error) {
    console.error("Ingest error:", error);
    return NextResponse.json(
      { error: "Failed to ingest file" },
      { status: 500 }
    );
  }
}

