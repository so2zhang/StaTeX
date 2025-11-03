// Vercel Blob storage helpers

import { put, list, del, type PutBlobResult, type ListBlobResultBlob } from "@vercel/blob";

export async function uploadFile(
  file: File | Blob,
  filename: string
): Promise<PutBlobResult> {
  try {
    const blob = await put(filename, file, {
      access: "public",
      contentType: file.type,
    });
    return blob;
  } catch (error) {
    console.error("Error uploading to Blob storage:", error);
    throw new Error("Failed to upload file");
  }
}

export async function listFiles(userId: string): Promise<ListBlobResultBlob[]> {
  try {
    const { blobs } = await list({ prefix: `users/${userId}/` });
    return blobs;
  } catch (error) {
    console.error("Error listing files:", error);
    throw new Error("Failed to list files");
  }
}

export async function deleteFile(url: string): Promise<void> {
  try {
    await del(url);
  } catch (error) {
    console.error("Error deleting file:", error);
    throw new Error("Failed to delete file");
  }
}

