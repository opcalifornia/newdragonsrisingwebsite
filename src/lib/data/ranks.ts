/**
 * The Mestizo Method's ranks and how each is tested.
 *
 * EMPTY on purpose. Rank names, their order, what each requires and what
 * a test costs are the association's to define; none of it is on the old
 * site. While this is empty the Academy shows the path by course level
 * (Beginner → Intermediate → Advanced → Instructor) and the testing page
 * takes submissions without naming a rank.
 *
 * TODO(client): the ranks in order — name, sash/belt colour if any, which
 * courses must be complete, and whether it can be tested by video.
 */
export type Rank = {
  id: string;
  name: string;
  /** Hex colour of the sash or belt, if the rank has one. */
  color?: string;
  requiresModules: string[];
  testableByVideo: boolean;
};

export const ranks: Rank[] = [];

/** TODO(client): fee per test in USD, or null while testing is free / unpriced. */
export const rankTestFeeUsd: { video: number | null; inPerson: number | null } = {
  video: null,
  inPerson: null,
};
