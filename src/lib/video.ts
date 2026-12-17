import "server-only";
import { createPrivateKey } from "node:crypto";
import { SignJWT } from "jose";

/**
 * Lesson video is served by Mux with *signed* playback: a playback id on
 * its own plays nothing, and the short-lived token that unlocks it is
 * only minted here, on the server, after the access check. That is what
 * stops a paid lesson's URL being passed around.
 *
 * Needs MUX_SIGNING_KEY_ID and MUX_SIGNING_PRIVATE_KEY (the base64 key
 * Mux shows once when you create a signing key). Not exercised against a
 * real Mux account in this environment — play one lesson end to end
 * before launch.
 */
export function isVideoConfigured(): boolean {
  return Boolean(process.env.MUX_SIGNING_KEY_ID && process.env.MUX_SIGNING_PRIVATE_KEY);
}

export type VideoGrant = { playbackId: string; playbackToken: string; thumbnailToken: string };

const TOKEN_LIFETIME = "6h";

async function sign(playbackId: string, audience: "v" | "t") {
  const pem = Buffer.from(process.env.MUX_SIGNING_PRIVATE_KEY!, "base64").toString("utf8");
  return new SignJWT({})
    .setProtectedHeader({ alg: "RS256", kid: process.env.MUX_SIGNING_KEY_ID! })
    .setSubject(playbackId)
    .setAudience(audience)
    .setExpirationTime(TOKEN_LIFETIME)
    .sign(createPrivateKey(pem));
}

export async function grantPlayback(playbackId: string): Promise<VideoGrant | null> {
  if (!isVideoConfigured()) return null;
  const [playbackToken, thumbnailToken] = await Promise.all([
    sign(playbackId, "v"),
    sign(playbackId, "t"),
  ]);
  return { playbackId, playbackToken, thumbnailToken };
}
