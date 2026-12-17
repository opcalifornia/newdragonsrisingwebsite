/**
 * The three posts from the old site's blog, in full: title, author, date,
 * cover image and body are all carried over from
 * newdragonsrising.com/post/{slug} (read December 2026). Nothing here was
 * written for this build.
 */

export type BlogPost = {
  slug: string;
  title: string;
  author: string;
  date: string;
  excerpt: string;
  cover: { src: string; alt: string };
  body: string[];
};

export const blogPosts: BlogPost[] = [
  {
    slug: "discovering-the-legacy-of-grand-master-rudy-torres",
    title: "Discovering the Legacy of Grand Master Rudy Torres",
    author: "David Aviles",
    date: "2025-02-12",
    excerpt:
      "In the realm of Filipino martial arts, there are legends whose legacy continues to inspire and shape the landscape of self-defense and combat techniques.",
    cover: {
      src: "/images/blog/legacy-of-grand-master-rudy-torres.jpg",
      alt: "Gold and silver martial arts medals and trophies laid out on red cloth.",
    },
    body: [
      "In the realm of Filipino martial arts, there are legends whose legacy continues to inspire and shape the landscape of self-defense and combat techniques. One such luminary is a revered Grand Master whose name is synonymous with skill, wisdom, and unparalleled expertise in the arts of Escrima, Arnis, and Kali.",
      "Grand Master Rudy Torres stands as a pillar of strength and knowledge in the world of martial arts, with a legacy that spans decades of dedication to honing his craft. His profound understanding of combat techniques, coupled with a deep-rooted respect for tradition and history, has solidified his reputation as a true master in his field.",
      "With a background that also includes mastery in Tae Kwon Do and Kenpo Karate, Grand Master Torres brings a dynamic blend of martial arts disciplines to the table, making him a versatile and formidable presence in the martial arts community.",
      "The impact of Grand Master Torres's teachings and philosophy is evident in the numerous students and disciples who have benefitted from his guidance and mentorship over the years. His dedication to preserving and promoting the cultural heritage of Filipino martial arts has helped to elevate the profile of Escrima, Arnis, and Kali on a global scale.",
      "As we delve deeper into the legacy of Grand Master Rudy Torres, we uncover a wealth of knowledge and expertise that continues to shape the way we approach self-defense, combat training, and personal development. His contributions to the martial arts world are truly unparalleled, and his influence is felt by martial artists and enthusiasts around the world.",
      "In celebrating the legacy of Grand Master Torres, we not only pay tribute to a formidable martial artist but also honor a teacher, a mentor, and a visionary whose impact will be felt for generations to come. His dedication to the arts of Escrima, Arnis, and Kali serves as a beacon of inspiration for all who seek to embark on their own martial arts journey.",
      "As we continue to learn and grow in the world of Filipino martial arts, let us always remember the enduring legacy of Grand Master Rudy Torres, a true master of his craft and a shining example of excellence in the martial arts community.",
    ],
  },
  {
    slug: "mastering-escrima-techniques-a-step-by-step-guide",
    title: "Mastering Escrima Techniques: A Step-by-Step Guide",
    author: "David Aviles",
    date: "2025-02-12",
    excerpt:
      "In the world of Filipino martial arts, there is a rich tradition of techniques that have been passed down through generations, each move telling a story of culture and history.",
    cover: {
      src: "/images/blog/mastering-escrima-techniques.jpg",
      alt: "Two wrapped training sticks lying on a dark mat beside red cord.",
    },
    body: [
      "In the world of Filipino martial arts, there is a rich tradition of techniques that have been passed down through generations, each move telling a story of culture and history. Today, we delve into the intricate art of Escrima, Arnis, and Kali. These martial arts are not just about fighting; they are about discipline, focus, and self-defense.",
      "One cannot embark on a journey through Escrima without understanding the lineage of masters who came before. In our case, we are fortunate to look to the teachings of Grand Master Torres, a luminary in the world of Filipino martial arts. His expertise in Escrima, Kali, and Arnis, as well as in Tae Kwon Do and Kenpo Karate, has left an indelible mark on the martial arts world.",
      "To truly master Escrima techniques, one must start with the basics. Footwork is crucial in Filipino martial arts, as it sets the foundation for all other movements. Learning how to properly position your feet and move with agility is key to becoming a skilled practitioner.",
      "Next, one must master the different strikes and blocks that are central to Escrima. With a focus on stick and knife fighting, practitioners learn how to defend themselves while also honing their offensive skills. Through consistent practice and dedication, one can begin to flow seamlessly from one technique to the next, creating a fluid and effective fighting style.",
      "Another important aspect of Escrima is the concept of disarms. In a real-life self-defense situation, being able to disarm an opponent can mean the difference between life and death. By studying the various disarm techniques in Escrima, practitioners gain the skills necessary to protect themselves and others in dangerous situations.",
      "Ultimately, mastering Escrima techniques is a lifelong journey that requires dedication, perseverance, and a deep respect for the martial art. By immersing oneself in the culture and history of Filipino martial arts, practitioners can not only improve their physical skills but also cultivate a sense of discipline and mindfulness that extends beyond the training mat.",
    ],
  },
  {
    slug: "unlocking-the-secrets-of-filipino-martial-arts-masters",
    title: "Unlocking the Secrets of Filipino Martial Arts Masters",
    author: "David Aviles",
    date: "2025-02-12",
    excerpt:
      "In the world of Filipino martial arts, there lies a rich tapestry of culture, history, and lineage that dates back generations.",
    cover: {
      src: "/images/blog/secrets-of-fma-masters.jpg",
      alt: "An ornate wrapped weapon handle and a curved blade resting on a wooden table.",
    },
    body: [
      "In the world of Filipino martial arts, there lies a rich tapestry of culture, history, and lineage that dates back generations. At New Dragons Rising, we are dedicated to unlocking the secrets of the masters who have paved the way for the art forms of Escrima, Arnis, and Kali to thrive and evolve.",
      "One such master that we hold in high regard is a prominent figure in the realm of Filipino martial arts, with a diverse background that includes expertise in Tae Kwon Do and Kenpo Karate. This master's legacy is deeply rooted in our site's lineage, and their teachings continue to shape and influence our practice.",
      "The art forms of Escrima, Arnis, and Kali are not just about self-defense and sport; they encompass a way of life that values discipline, respect, and continuous learning. By studying under the guidance of esteemed masters, practitioners can unlock the secrets of these ancient arts and deepen their understanding of the techniques and philosophies that define them.",
      "As we strive to promote a greater understanding of Filipino martial arts and their global impact, our site will soon be supporting The American Filipino Martial Arts Association. We also have plans to offer merchandise, online classes, and a community forum where like-minded individuals can come together to share their knowledge and passion for these art forms.",
      "At New Dragons Rising, we believe that the key to mastering Filipino martial arts lies in honoring the traditions of the past while embracing innovation and growth. By delving into the teachings of the masters who have come before us, we can unlock the secrets that will guide us on our own journey towards expertise and enlightenment in Escrima, Arnis, and Kali.",
    ],
  },
];

export function getAllBlogPosts() {
  return blogPosts;
}

export function getBlogPostBySlug(slug: string) {
  return blogPosts.find((p) => p.slug === slug);
}
