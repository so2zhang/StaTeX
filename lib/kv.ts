// Vercel KV helpers for profiles and feedback

import { kv } from "@vercel/kv";
import type { UserId, StyleProfile, FeedbackProfile } from "./types";

export async function getStyleProfile(
  uid: UserId
): Promise<StyleProfile | null> {
  try {
    const profile = await kv.get<StyleProfile>(`style:${uid}`);
    return profile;
  } catch (error) {
    console.error("Error fetching style profile:", error);
    return null;
  }
}

export async function saveStyleProfile(
  uid: UserId,
  sp: StyleProfile
): Promise<void> {
  try {
    await kv.set(`style:${uid}`, JSON.stringify(sp));
  } catch (error) {
    console.error("Error saving style profile:", error);
    throw new Error("Failed to save style profile");
  }
}

export async function getFeedback(
  uid: UserId
): Promise<FeedbackProfile | null> {
  try {
    const profile = await kv.get<FeedbackProfile>(`feedback:${uid}`);
    return profile;
  } catch (error) {
    console.error("Error fetching feedback profile:", error);
    return null;
  }
}

export async function saveFeedback(
  uid: UserId,
  fp: FeedbackProfile
): Promise<void> {
  try {
    await kv.set(`feedback:${uid}`, JSON.stringify(fp));
  } catch (error) {
    console.error("Error saving feedback profile:", error);
    throw new Error("Failed to save feedback profile");
  }
}

export async function mergeFeedbackOverrides(
  uid: UserId,
  newPreferences: FeedbackProfile["preferences"]
): Promise<void> {
  const existing = await getFeedback(uid);
  
  if (!existing) {
    const newProfile: FeedbackProfile = {
      version: 1,
      preferences: newPreferences,
    };
    await saveFeedback(uid, newProfile);
    return;
  }

  // Merge: newest first, remove duplicates by rule name
  const merged = [...newPreferences, ...existing.preferences];
  const seen = new Set<string>();
  const unique: FeedbackProfile["preferences"] = [];

  for (const pref of merged) {
    if (!seen.has(pref.rule)) {
      seen.add(pref.rule);
      unique.push(pref);
    }
  }

  existing.preferences = unique;
  await saveFeedback(uid, existing);
}

