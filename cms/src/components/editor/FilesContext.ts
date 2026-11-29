import { createContext, useContext } from "react";

import type { FileType, WebFile } from "@/data/types";

export const FilesContext = createContext<Array<WebFile>>([]);

export function useFilesOfType(type: FileType): Array<string> {
  const files = useContext(FilesContext);
  return files.filter((f) => f.type === type).map((f) => f.key);
}
