import { ArrowRight } from "@/components/CatIcons";
import Link from "@/components/AppLink";
import { notFound } from "next/navigation";
import { StoryFeed } from "@/components/StoryFeed";
import { SAMPLE_STORIES } from "@/components/sampleStories";
export function generateStaticParams() {
  return SAMPLE_STORIES.map(({ id }) => ({ id }));
}
export default async function StoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!SAMPLE_STORIES.some((s) => s.id === id)) notFound();
  return (
    <>
      <Link className="inline-flex items-center gap-2 mb-4 text-sm" href="/">
        <ArrowRight /> همه داستان‌ها
      </Link>
      <StoryFeed key={id} detail={id} />
    </>
  );
}
