export interface PostImage {
  src: string;
  alt: string;
}

export interface Post {
  title: string;
  published: string;
  slug: string;
  hidden: boolean;
  gallery: boolean;
  external_link: string | null;
  content_html: string;
  preview_html: string | null;
  images: Array<PostImage>;
}

export function slug(item: Post): string {
  const year = new Date(item.published).getFullYear().toString();
  return `${year}/${item.slug}`;
}

export function subtitle(item: Post): string {
  if (item.external_link) {
    return `${hostname(item.external_link)} • ${timestamp(item.published)}`;
  }
  return timestamp(item.published);
}

export function url(item: Post): string {
  if (item.external_link) {
    return item.external_link;
  }
  return `/${slug(item)}`;
}

export function absoluteUrl(item: Post): string {
  if (item.external_link) {
    return item.external_link;
  }
  return `https://george.black/${slug(item)}`;
}

export function preview(item: Post): string {
  return item.preview_html || item.content_html || "";
}

export function image(item: Post): string {
  return item.images[0]?.src || "";
}

export function images(item: Post): Array<PostImage> {
  return item.images.slice(0, 6);
}

export function readMore(item: Post): boolean {
  if (item.external_link) {
    return false;
  }
  if (!item.preview_html) {
    return false;
  }
  return true;
}

export function timestamp(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "America/Chicago",
  });
}

export function hostname(url: string): string {
  const parsed = new URL(url);
  return parsed.hostname.replace(/^www\./, "");
}
