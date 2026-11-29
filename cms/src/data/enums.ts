// Kept free of zod so browser code can import these checks cheaply.

export const POST_STATUSES = ["draft", "published"] as const;

export type PostStatus = (typeof POST_STATUSES)[number];

export function isPostStatus(value: unknown): value is PostStatus {
  return POST_STATUSES.some((status) => status === value);
}

export const FILE_TYPES = ["IMAGE", "VIDEO", "DOCUMENT"] as const;

export type FileType = (typeof FILE_TYPES)[number];

export function isFileType(value: unknown): value is FileType {
  return FILE_TYPES.some((type) => type === value);
}
