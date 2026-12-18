import type { Votes, Category } from "@/lib/stories";

export interface StoryPreviewItem {
  profileId?: string;
  local?: boolean;
  anonymous?: boolean;
  nickname?: string;
  id: string;
  tag: Category;
  timeAgo: string;
  title: string;
  body: string;
  initialVotes: Votes;
  initialLikes?: number;
  initialDislikes?: number;
  comments: string[];
}
