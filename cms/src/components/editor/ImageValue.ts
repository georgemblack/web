import type { PortableTextBlock } from "@portabletext/editor";

export interface ImageValue {
  key: string;
  alt: string;
  caption?: string;
}

// Missing or malformed fields fall back to empty values.
export function readImageValue(value: PortableTextBlock): ImageValue {
  return {
    key: "key" in value && typeof value.key === "string" ? value.key : "",
    alt: "alt" in value && typeof value.alt === "string" ? value.alt : "",
    caption: "caption" in value && typeof value.caption === "string" ? value.caption : undefined,
  };
}
