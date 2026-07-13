import { useEffect, useState } from "react";
import { studioPerfDomAttrs, subscribeStudioPerf } from "./studioPerf";

export function useStudioPerfAttrs(): Record<string, string> {
  const [attrs, setAttrs] = useState(studioPerfDomAttrs);
  useEffect(() => subscribeStudioPerf(() => setAttrs(studioPerfDomAttrs())), []);
  return attrs;
}
