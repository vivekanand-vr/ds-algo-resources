import { Fragment } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import { highlightToHast, normalizeLang } from "@/lib/content/highlight";
import { CodeFrame } from "./CodeFrame";

interface CodeProps {
  code: string;
  lang?: string;
  title?: string;
  numbered?: boolean;
  collapseAfter?: number;
}

/** Server-highlighted code block (Shiki at build time, zero client JS besides copy). */
export async function Code({ code, lang = "cpp", title, numbered = false, collapseAfter }: CodeProps) {
  const hast = await highlightToHast(code, lang);
  const rendered = toJsxRuntime(hast, { Fragment, jsx, jsxs });
  return (
    <CodeFrame code={code} lang={normalizeLang(lang)} title={title} numbered={numbered} collapseAfter={collapseAfter}>
      {rendered}
    </CodeFrame>
  );
}
