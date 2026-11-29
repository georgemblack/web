import type { PortableTextBlock } from "@portabletext/editor";

export interface VideoValue {
  key: string;
  caption?: string;
  controls?: boolean;
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
}

// Missing or malformed fields fall back to empty values.
export function readVideoValue(value: PortableTextBlock): VideoValue {
  return {
    key: "key" in value && typeof value.key === "string" ? value.key : "",
    caption: "caption" in value && typeof value.caption === "string" ? value.caption : undefined,
    controls:
      "controls" in value && typeof value.controls === "boolean" ? value.controls : undefined,
    autoplay:
      "autoplay" in value && typeof value.autoplay === "boolean" ? value.autoplay : undefined,
    muted: "muted" in value && typeof value.muted === "boolean" ? value.muted : undefined,
    loop: "loop" in value && typeof value.loop === "boolean" ? value.loop : undefined,
  };
}
