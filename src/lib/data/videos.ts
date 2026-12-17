/**
 * The public video library.
 *
 * EMPTY on purpose — nothing has been filmed yet. /videos explains what's
 * coming and points at the free lessons; the grid appears with the first
 * entry.
 *
 * TODO(client): for each video — title, one-line description, the
 * playback id from the video host, a poster image, and its topic.
 */
export type LibraryVideo = {
  slug: string;
  title: string;
  description: string;
  topic: "Technique" | "Lineage" | "Seminar" | "Dojo";
  /** Mux playback id (public videos use a public playback policy). */
  playbackId: string;
  poster: string;
  durationSeconds: number;
  publishedOn: string;
};

export const libraryVideos: LibraryVideo[] = [];
