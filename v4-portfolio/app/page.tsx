import { getAllPosts, getAllProjects } from "@/lib/mdx";
import { HOME_POST_SLUGS, pickBySlug } from "@/lib/curation";
import { safeJsonLd } from "@/lib/json-ld";
import { Hero } from "@/components/Hero";
import { Experience } from "@/components/Experience";
import { Projects } from "@/components/Projects";
import { Blogs } from "@/components/Blogs";
import { HomeChrome } from "@/components/HomeChrome";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Atharv Dange",
  url: "https://www.atharvdange.com",
  jobTitle: "Full Stack Engineer",
  knowsAbout: [
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "React Native",
    "OAuth 2.0",
    "OIDC",
    "PostgreSQL",
    "REST APIs",
  ],
  sameAs: [
    "https://github.com/atharvdange618",
    "https://linkedin.com/in/atharvdange",
    "https://x.com/atharvdangedev",
  ],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Pune",
    addressRegion: "Maharashtra",
    addressCountry: "India",
  },
  description:
    "Full Stack Engineer and React Native developer shipping production web and mobile apps, developer tools and backend systems.",
};

export default function Home() {
  const projects = getAllProjects();
  const posts = pickBySlug(getAllPosts(), HOME_POST_SLUGS);

  return (
    <div className="home">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <Hero />
      <Experience />
      <Projects projects={projects} />
      <Blogs posts={posts} />
      <HomeChrome />
    </div>
  );
}
