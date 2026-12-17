import { Fragment, type ReactNode } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import path from "node:path";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import GithubSlugger from "github-slugger";
import { toString as hastToString } from "hast-util-to-string";
import { toJsxRuntime, type Components } from "hast-util-to-jsx-runtime";
import { visit, SKIP } from "unist-util-visit";
import type { Element, ElementContent, Root } from "hast";
import { highlightToHast, normalizeLang } from "./highlight";
import { resolveRepoPath, routeForRepoPath } from "./load";
import { githubBlobUrl } from "../site";
import { CodeFrame } from "@/components/code/CodeFrame";
import { MdLink } from "@/components/content/MdLink";

export interface TocItem {
  id: string;
  text: string;
  depth: 2 | 3;
}

/**
 * Render one of the repo's markdown files to React at build time:
 * GitHub-compatible heading ids, links rewritten to site routes, Shiki code.
 */
export async function renderMarkdown(markdown: string, repoPath: string): Promise<{ content: ReactNode; toc: TocItem[] }> {
  const processor = unified().use(remarkParse).use(remarkGfm).use(remarkRehype);
  const tree = (await processor.run(processor.parse(markdown))) as Root;
  const dir = path.posix.dirname(repoPath);
  const slugger = new GithubSlugger();
  const toc: TocItem[] = [];
  const codeBlocks: { node: Element; parent: Element | Root; index: number }[] = [];

  // Drop the first H1: the page header shows the title.
  const firstH1 = tree.children.findIndex((n) => n.type === "element" && n.tagName === "h1");
  if (firstH1 >= 0) tree.children.splice(firstH1, 1);

  visit(tree, "element", (node, index, parent) => {
    if (/^h[1-6]$/.test(node.tagName)) {
      const text = hastToString(node);
      const id = slugger.slug(text);
      node.properties = { ...node.properties, id };
      if (node.tagName === "h2" || node.tagName === "h3") toc.push({ id, text, depth: node.tagName === "h2" ? 2 : 3 });
      node.children.push({
        type: "element",
        tagName: "a",
        properties: { href: `#${id}`, className: ["heading-anchor"], ariaHidden: "true", tabIndex: -1 },
        children: [{ type: "text", value: "#" }],
      });
      return SKIP;
    }

    if (node.tagName === "a") {
      const href = String(node.properties?.href ?? "");
      if (/^(https?:|mailto:)/.test(href)) {
        node.properties = { ...node.properties, target: "_blank", rel: ["noreferrer"] };
      } else if (href && !href.startsWith("#") && !href.startsWith("/")) {
        const [target, hash] = href.split("#");
        const resolved = resolveRepoPath(dir, target);
        const route = routeForRepoPath(resolved);
        if (route) {
          const routeHasHash = route.includes("#");
          node.properties = { ...node.properties, href: routeHasHash || !hash ? route : `${route}#${hash}` };
        } else {
          node.properties = { ...node.properties, href: githubBlobUrl(resolved), target: "_blank", rel: ["noreferrer"] };
        }
      }
      return;
    }

    if (node.tagName === "pre" && parent && index !== undefined) {
      codeBlocks.push({ node, parent: parent as Element | Root, index });
      return SKIP;
    }

    if (node.tagName === "table" && parent && index !== undefined) {
      (parent as Element).children[index] = {
        type: "element",
        tagName: "div",
        properties: { className: ["not-prose-table", "overflow-x-auto", "rounded-xl", "border", "border-line"] },
        children: [{ ...node, properties: { ...node.properties, className: ["!border-0"] } }],
      };
      return SKIP;
    }
  });

  for (const { node, parent, index } of codeBlocks) {
    const codeEl = node.children.find((c): c is Element => c.type === "element" && c.tagName === "code");
    if (!codeEl) continue;
    const classes = (codeEl.properties?.className as string[] | undefined) ?? [];
    const lang = classes.find((c) => c.startsWith("language-"))?.slice("language-".length) ?? "text";
    const code = hastToString(codeEl).replace(/\n$/, "");
    const highlighted = await highlightToHast(code, lang);
    const frame: Element = {
      type: "element",
      tagName: "code-frame",
      properties: { code, lang: normalizeLang(lang), collapseAfter: 40 },
      children: highlighted.children as ElementContent[],
    };
    parent.children[index] = frame;
  }

  const components = {
    "code-frame": ({ code, lang, collapseAfter, children }: { code: string; lang: string; collapseAfter: number; children: ReactNode }) => (
      <div className="not-prose my-5">
        <CodeFrame code={code} lang={lang} collapseAfter={Number(collapseAfter)}>
          {children}
        </CodeFrame>
      </div>
    ),
    a: MdLink,
  } as unknown as Components;

  const content = toJsxRuntime(tree, { Fragment, jsx, jsxs, components, passKeys: true });
  return { content, toc };
}
