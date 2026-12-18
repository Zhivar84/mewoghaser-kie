import type { Category, StoryInput, VerdictKey, Votes } from "./stories";

// Proposed JSON representations. See docs/API.md for paths and authorization.
export type Reaction = "like" | "dislike";
export type Author = { nickname: string | null };
export type Profile = Author & {
  coat: number;
  extras: string[];
  avatar: boolean;
  anonymous?: boolean;
};
export type Reactions = {
  likes: number;
  dislikes: number;
  mine: Reaction | null;
};
export type Poll = { counts: Votes; mine: VerdictKey | null };
export type Story = Omit<StoryInput, "nickname"> & {
  id: string;
  author: Author;
  createdAt: string;
  poll: Poll;
  reactions: Reactions;
  commentCount: number;
  saved: boolean;
};
export type CommentInput = { text: string; parentId: string | null; anonymous?: boolean };
export type StoryComment = CommentInput & {
  id: string;
  storyId: string;
  author: Author;
  createdAt: string;
  reactions: Reactions;
};
export type Page<T> = { items: T[]; nextCursor: string | null };
export type ApiError = { error: { code: string; message: string } };
export type FeedQuery = {
  sort?: "latest" | "trending";
  category?: Category;
  saved?: boolean;
  cursor?: string;
  limit?: number;
};
