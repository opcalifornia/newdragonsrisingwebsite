"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Play } from "lucide-react";
import type { VideoGrant } from "@/lib/video";

// The player is heavy and only ever needed once someone presses into a lesson page.
const MuxPlayer = dynamic(() => import("@mux/mux-player-react"), { ssr: false });

export type LessonVideoState = "ready" | "not-filmed" | "not-connected";

/**
 * Plays a lesson when there is one to play, and says plainly why not
 * otherwise: the lesson has no video yet, or the video host isn't
 * connected.
 */
export function LessonPlayer({
  lessonTitle,
  grant,
  state,
  poster,
}: {
  lessonTitle: string;
  grant?: VideoGrant | null;
  state: LessonVideoState;
  /** A still to sit behind the "no video yet" message. */
  poster?: string;
}) {
  if (state === "ready" && grant) {
    return (
      <div className="aspect-video overflow-hidden rounded-sm border border-surface-border bg-black">
        <MuxPlayer
          playbackId={grant.playbackId}
          tokens={{ playback: grant.playbackToken, thumbnail: grant.thumbnailToken }}
          metadata={{ video_title: lessonTitle }}
          accentColor="#e41209"
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    );
  }

  return (
    <div className="relative aspect-video overflow-hidden rounded-sm border border-surface-border bg-surface">
      {poster && (
        <Image
          src={poster}
          alt=""
          fill
          preload
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="object-cover brightness-[0.3] saturate-[0.7]"
        />
      )}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-red-core">
          <Play className="ml-1 text-red-highlight" size={20} aria-hidden="true" />
        </div>
        <p className="text-white">{lessonTitle}</p>
        <p className="max-w-xs text-xs text-text-body">
          {state === "not-filmed"
            ? "This lesson is being filmed. It will play here as soon as it's ready."
            : "Video hosting isn't connected yet — set MUX_SIGNING_KEY_ID and MUX_SIGNING_PRIVATE_KEY."}
        </p>
      </div>
    </div>
  );
}
