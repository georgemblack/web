import { render, renderPreview } from "./transform";
import type {
  CreatePostInput,
  FileType,
  ListFilesFilters,
  ListPostsFilters,
  Post,
  PostListItem,
  UpdatePostInput,
  WebFile,
} from "./types";
import { createPostInputSchema, updatePostInputSchema } from "./types";

export async function getPost(db: D1Database, id: string): Promise<Post | null> {
  const row = await db
    .prepare(
      "SELECT id, title, published, slug, status, hidden, gallery, external_link, content_pt FROM posts WHERE id = ? AND deleted = 0",
    )
    .bind(id)
    .first<
      Omit<Post, "content" | "hidden" | "gallery"> & {
        content_pt: string | null;
        hidden: number;
        gallery: number;
      }
    >();

  if (!row) {
    return null;
  }

  const content: unknown = JSON.parse(row.content_pt ?? "[]");
  return {
    id: row.id,
    title: row.title,
    published: row.published,
    slug: row.slug,
    status: row.status,
    hidden: row.hidden === 1,
    gallery: row.gallery === 1,
    external_link: row.external_link,
    content,
  };
}

export async function listPosts(
  db: D1Database,
  filters?: ListPostsFilters,
): Promise<Array<PostListItem>> {
  let query = "SELECT id, title, published, status, hidden, gallery FROM posts WHERE deleted = 0";
  const bindings: Array<string | number> = [];

  if (filters?.hidden !== undefined) {
    query += " AND hidden = ?";
    bindings.push(filters.hidden ? 1 : 0);
  }

  if (filters?.state !== undefined) {
    query += " AND status = ?";
    bindings.push(filters.state);
  }

  query += " ORDER BY published DESC";

  const result = await db
    .prepare(query)
    .bind(...bindings)
    .all<
      Omit<PostListItem, "hidden" | "gallery"> & {
        hidden: number;
        gallery: number;
      }
    >();
  return result.results.map((row) => ({
    ...row,
    hidden: row.hidden === 1,
    gallery: row.gallery === 1,
  }));
}

export async function createPost(db: D1Database, input: CreatePostInput): Promise<Post> {
  const validated = createPostInputSchema.parse(input);

  const id = crypto.randomUUID();
  const contentHtml = render(validated.content);
  const previewHtml = renderPreview(validated.content);

  const serializedContent = JSON.stringify(validated.content);
  await db
    .prepare(
      "INSERT INTO posts (id, title, published, slug, status, hidden, gallery, external_link, content_pt, content_html, preview_html) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(
      id,
      validated.title,
      validated.published,
      validated.slug,
      validated.status,
      validated.hidden ? 1 : 0,
      validated.gallery ? 1 : 0,
      validated.external_link,
      serializedContent,
      contentHtml,
      previewHtml,
    )
    .run();

  return {
    id,
    title: validated.title,
    published: validated.published,
    slug: validated.slug,
    status: validated.status,
    hidden: validated.hidden,
    gallery: validated.gallery,
    external_link: validated.external_link,
    content: validated.content,
  };
}

export async function updatePost(db: D1Database, input: UpdatePostInput): Promise<Post | null> {
  const validated = updatePostInputSchema.parse(input);

  const existing = await db
    .prepare("SELECT id FROM posts WHERE id = ? AND deleted = 0")
    .bind(validated.id)
    .first<{ id: string }>();
  if (!existing) {
    return null;
  }

  const serializedContent = JSON.stringify(validated.content);
  const contentHtml = render(validated.content);
  const previewHtml = renderPreview(validated.content);

  await db
    .prepare(
      "UPDATE posts SET title = ?, published = ?, slug = ?, status = ?, hidden = ?, gallery = ?, external_link = ?, content_pt = ?, content_html = ?, preview_html = ? WHERE id = ?",
    )
    .bind(
      validated.title,
      validated.published,
      validated.slug,
      validated.status,
      validated.hidden ? 1 : 0,
      validated.gallery ? 1 : 0,
      validated.external_link,
      serializedContent,
      contentHtml,
      previewHtml,
      validated.id,
    )
    .run();

  return {
    id: validated.id,
    title: validated.title,
    published: validated.published,
    slug: validated.slug,
    status: validated.status,
    hidden: validated.hidden,
    gallery: validated.gallery,
    external_link: validated.external_link,
    content: validated.content,
  };
}

export async function deletePost(db: D1Database, id: string): Promise<boolean> {
  await db.prepare("UPDATE posts SET deleted = 1 WHERE id = ?").bind(id).run();
  return true;
}

export async function listFiles(
  db: D1Database,
  filters: ListFilesFilters,
): Promise<Array<WebFile>> {
  let query = "SELECT key, type, year, optimize FROM files";
  const conditions: Array<string> = [];
  const bindings: Array<string | number> = [];

  if (filters.year !== undefined) {
    conditions.push("year = ?");
    bindings.push(filters.year);
  }

  if (filters.type !== undefined) {
    const types = Array.isArray(filters.type) ? filters.type : [filters.type];
    if (types.length === 0) {
      return [];
    }
    conditions.push(`type IN (${types.map(() => "?").join(", ")})`);
    bindings.push(...types);
  }

  if (conditions.length > 0) {
    query += ` WHERE ${conditions.join(" AND ")}`;
  }
  query += " ORDER BY key";

  const result = await db
    .prepare(query)
    .bind(...bindings)
    .all<{ key: string; type: FileType; year: number; optimize: number }>();
  return result.results.map((row) => ({
    ...row,
    optimize: row.optimize === 1,
  }));
}

export async function createFile(
  db: D1Database,
  key: string,
  type: FileType,
  year: number,
  optimize: boolean,
): Promise<WebFile> {
  await db
    .prepare("INSERT INTO files (key, type, year, optimize) VALUES (?, ?, ?, ?)")
    .bind(key, type, year, optimize ? 1 : 0)
    .run();
  return { key, type, year, optimize };
}

export async function toggleFileOptimize(db: D1Database, key: string): Promise<boolean> {
  const file = await db
    .prepare(
      "UPDATE files SET optimize = CASE WHEN optimize = 1 THEN 0 ELSE 1 END WHERE key = ? AND type = 'IMAGE' RETURNING optimize",
    )
    .bind(key)
    .first<{ optimize: number }>();
  if (!file) {
    throw new Error("Image not found");
  }
  return file.optimize === 1;
}

export async function deleteFile(db: D1Database, key: string): Promise<boolean> {
  await db.prepare("DELETE FROM files WHERE key = ?").bind(key).run();
  return true;
}
