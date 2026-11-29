import type { TypedObject } from "@portabletext/types";
import { z } from "zod";

import type { FileType, PostStatus } from "./enums";
import { POST_STATUSES } from "./enums";

export type { FileType, PostStatus } from "./enums";

export interface ImageValue {
  key: string;
  alt: string;
  caption?: string;
}

export interface VideoValue {
  key: string;
  caption?: string;
  controls?: boolean;
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
}

export interface CodeValue {
  text: string;
}

/** A post as stored in the database and edited by the CMS. */
export interface Post {
  id: string;
  title: string;
  published: string;
  slug: string;
  status: PostStatus;
  hidden: boolean;
  gallery: boolean;
  external_link: string | null;
  // Portable Text blocks. Typed loosely here to avoid deep type instantiation
  // in TanStack's inference.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content: any;
}

export interface PostListItem {
  id: string;
  title: string;
  published: string;
  status: PostStatus;
  hidden: boolean;
  gallery: boolean;
}

export interface ListPostsFilters {
  hidden?: boolean;
  state?: PostStatus;
}

export interface ListFilesFilters {
  year?: number;
  type?: FileType | Array<FileType>;
}

export interface WebFile {
  key: string;
  type: FileType;
  year: number;
  optimize: boolean;
}

// Zod schemas for DB inputs
const postStatusSchema = z.enum(POST_STATUSES);
const iso8601String = z.iso.datetime();
const slugString = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const urlString = z.string().url().nullable();

// Every Portable Text block or object carries a `_type` naming what it is.
function isTypedObject(value: unknown): value is TypedObject {
  return (
    typeof value === "object" &&
    value !== null &&
    "_type" in value &&
    typeof value._type === "string"
  );
}
const contentSchema = z.array(z.custom<TypedObject>(isTypedObject));

export const createPostInputSchema = z.object({
  title: z.string(),
  published: iso8601String,
  slug: slugString,
  status: postStatusSchema,
  hidden: z.boolean(),
  gallery: z.boolean(),
  content: contentSchema,
  external_link: urlString,
});

export const updatePostInputSchema = z.object({
  id: z.string(),
  title: z.string(),
  published: iso8601String,
  slug: slugString,
  status: postStatusSchema,
  hidden: z.boolean(),
  gallery: z.boolean(),
  content: contentSchema,
  external_link: urlString,
});

export type CreatePostInput = z.infer<typeof createPostInputSchema>;
export type UpdatePostInput = z.infer<typeof updatePostInputSchema>;
