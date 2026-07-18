import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from "lz-string";
import { activitySchema, type Activity } from "@/lib/schemas";

export const MAX_SHARE_PAYLOAD_LENGTH = 7_500;

export type ShareResult =
  | { ok: true; payload: string }
  | { ok: false; reason: "too_large" | "unsupported_browser" };

export function encodeActivity(activity: Activity): ShareResult {
  if (typeof TextEncoder === "undefined") {
    return { ok: false, reason: "unsupported_browser" };
  }
  const validated = activitySchema.parse(activity);
  const payload = compressToEncodedURIComponent(JSON.stringify(validated));
  if (!payload || payload.length > MAX_SHARE_PAYLOAD_LENGTH) {
    return { ok: false, reason: "too_large" };
  }
  return { ok: true, payload };
}

export function decodeActivity(payload: string): Activity {
  if (!payload || payload.length > MAX_SHARE_PAYLOAD_LENGTH) {
    throw new Error("The activity link is empty or too large.");
  }
  const json = decompressFromEncodedURIComponent(payload);
  if (!json) throw new Error("The activity link could not be decoded.");
  return activitySchema.parse(JSON.parse(json));
}

export function makeShareUrl(
  activity: Activity,
  origin: string,
): ShareResult & { url?: string } {
  const encoded = encodeActivity(activity);
  if (!encoded.ok) return encoded;
  return { ...encoded, url: `${origin}/student#activity=${encoded.payload}` };
}
