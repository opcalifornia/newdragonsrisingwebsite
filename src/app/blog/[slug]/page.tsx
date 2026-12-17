import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllBlogPosts, getBlogPostBySlug } from "@/lib/data/blog-posts";
import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { JsonLd } from "@/components/json-ld";
import { siteConfig } from "@/lib/site-config";

export function generateStaticParams() {
  return getAllBlogPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return {};
  return { title: post.title, description: post.excerpt };
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-2xl px-4 py-20 sm:px-6 lg:px-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          datePublished: post.date,
          author: { "@type": "Person", name: post.author },
          image: `${siteConfig.url}${post.cover.src}`,
          publisher: { "@type": "Organization", name: siteConfig.name },
        }}
      />
      <Photo
        src={post.cover.src}
        alt={post.cover.alt}
        sizes="(min-width: 768px) 42rem, 100vw"
        priority
        plain
        className="aspect-[16/9] w-full"
      />

      <p className="mt-8 text-sm text-text-muted">
        {post.author} · {formatDate(post.date)}
      </p>
      <h1 className="mt-3 font-display text-3xl text-white sm:text-5xl">{post.title}</h1>
      <div className="gold-rule mt-8 w-24" />

      <div className="mt-8 space-y-6 text-lg leading-relaxed text-text-body">
        {post.body.map((paragraph, i) => (
          <p key={i} className={i === 0 ? "text-xl text-white" : undefined}>
            {paragraph}
          </p>
        ))}
      </div>

      <div className="mt-14 rounded-sm border border-gold-core/40 bg-surface p-8 text-center">
        <p className="font-display text-2xl text-white">Reading is the easy part</p>
        <p className="mt-2 text-text-body">The first lessons of the Academy are free.</p>
        <Link href="/trial" className="mt-5 inline-block rounded-sm bg-red-fill px-6 py-3 text-sm font-medium text-white hover:bg-red-press">
          Start free
        </Link>
      </div>
    </article>
  );
}
