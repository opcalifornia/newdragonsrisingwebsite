/**
 * Real testimonials only. The old site had none, and this build will not
 * write any — the homepage section and /testimonials stay hidden while
 * this list is empty.
 *
 * TODO(client): 3–6 real quotes. For each: the words, the person's name
 * as they want it shown, what they train (or which school they run), and
 * their OK to publish it. A short video works too — add `videoUrl`.
 */
export type Testimonial = {
  quote: string;
  name: string;
  context: string;
  videoUrl?: string;
};

export const testimonials: Testimonial[] = [];
