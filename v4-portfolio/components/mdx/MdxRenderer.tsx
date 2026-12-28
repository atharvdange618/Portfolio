import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import { Callout } from "./Callout";
import { CodeBlock } from "./CodeBlock";
import { HeadingLink } from "./HeadingLink";
import { LONG_CODE_LINES, countLines } from "@/lib/reading";
import { StatusBadge } from "./StatusBadge";
import { StackTag } from "./StackTag";
import { TerminalLabel } from "./TerminalLabel";
import { GraphCheck } from "@/components/graph-check";
import { GraphCompare } from "@/components/graph-compare";
import { GraphDiff } from "@/components/graph-diff";
import { GraphFlow } from "@/components/graph-flow";
import { GraphSpec } from "@/components/graph-spec";
import { GraphTable } from "@/components/graph-table";
import { GraphTimeline } from "@/components/graph-timeline";
import { GraphTree } from "@/components/graph-tree";
import Link from "next/link";
import React from "react";

interface MdxRendererProps {
  source: string;
}

interface MdxNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: MdxNode[];
  value?: string;
  name?: string;
  attributes?: { type: string; name: string; value: string }[];
}

const MERMAID_CLASSES = new Set(["language-mermaid"]);

const customMermaidPlugin = () => (tree: MdxNode) => {
  function walk(node: MdxNode) {
    if (!node.children) return;
    for (let i = 0; i < node.children.length; i++) {
      const child = node.children[i];
      if (
        child.type === "element" &&
        child.tagName === "pre" &&
        child.children &&
        child.children.length === 1 &&
        child.children[0].tagName === "code" &&
        child.children[0].properties &&
        Array.isArray(
          (child.children[0].properties as { className?: string[] }).className,
        ) &&
        (
          (child.children[0].properties as { className?: string[] })
            .className || []
        ).some((cls) => MERMAID_CLASSES.has(cls))
      ) {
        const codeNode = child.children[0];
        const rawText = (codeNode.children || [])
          .reduce<string>((acc, c: MdxNode) => {
            if (c.type === "text") acc += c.value || "";
            return acc;
          }, "")
          .trim();

        node.children[i] = {
          type: "element",
          tagName: "div",
          properties: {
            className: ["mermaid"],
          },
          children: [
            {
              type: "text",
              value: rawText.trim(),
            },
          ],
        };
      } else {
        walk(child);
      }
    }
  }
  walk(tree);
};

function textOf(node: MdxNode): string {
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(textOf).join("");
}

function findPre(node: MdxNode): MdxNode | undefined {
  if (node.tagName === "pre") return node;
  for (const child of node.children ?? []) {
    const pre = findPre(child);
    if (pre) return pre;
  }
  return undefined;
}

// Wraps long code blocks so the reader can unfold them.
const foldLongCodePlugin = () => (tree: MdxNode) => {
  function walk(node: MdxNode): void {
    if (!node.children) return;
    node.children.forEach((child, i) => {
      const isFigure = child.properties && "data-rehype-pretty-code-figure" in child.properties;
      if (isFigure || child.tagName === "pre") {
        const pre = findPre(child);
        const lines = pre ? countLines(textOf(pre)) : 0;
        if (pre && lines > LONG_CODE_LINES && pre.properties?.["data-language"] !== "ascii") {
          node.children![i] = {
            type: "mdxJsxFlowElement",
            name: "CodeBlock",
            attributes: [{ type: "mdxJsxAttribute", name: "lines", value: String(lines) }],
            children: [child],
          };
        }
        return;
      }
      walk(child);
    });
  }
  walk(tree);
};

function heading(Tag: "h2" | "h3") {
  return function Heading({ id, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>): React.ReactElement {
    return (
      <Tag id={id} {...props}>
        {children}
        {id && <HeadingLink id={id} label={plainText(children)} />}
      </Tag>
    );
  };
}

function plainText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plainText).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return plainText(node.props.children);
  return "";
}

const components = {
  h2: heading("h2"),
  h3: heading("h3"),
  CodeBlock: ({ lines, children }: { lines: string; children: React.ReactNode }) => (
    <CodeBlock lines={Number(lines)}>{children}</CodeBlock>
  ),
  Callout,
  StatusBadge,
  StackTag,
  TerminalLabel,
  GraphCheck,
  GraphCompare,
  GraphDiff,
  GraphFlow,
  GraphSpec,
  GraphTable,
  GraphTimeline,
  GraphTree,
  a: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href?: string }) => {
    const isAnchor = href?.startsWith("#");
    const isRelative = href?.startsWith("/");
    if (isAnchor) {
      return (
        <a href={href} {...props}>
          {children}
        </a>
      );
    }
    if (isRelative) {
      return (
        <Link href={href!} {...props}>
          {children}
        </Link>
      );
    }
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
        <span className="sr-only"> (opens in new tab)</span>
      </a>
    );
  },
};

/** Renders a short piece of plain Markdown, such as a post summary. */
export async function InlineMarkdown({ source }: MdxRendererProps): Promise<React.ReactElement> {
  const { content } = await compileMDX({
    source,
    options: { mdxOptions: { format: "md", remarkPlugins: [remarkGfm] } },
    components: { a: components.a },
  });
  return <>{content}</>;
}

export async function MdxRenderer({ source }: MdxRendererProps) {
  const { content } = await compileMDX({
    source,
    options: {
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [
          customMermaidPlugin,
          rehypeSlug,
          [
            rehypePrettyCode,
            {
              theme: { dark: "vesper", light: "github-light" },
              keepBackground: false,
            },
          ],
          foldLongCodePlugin,
        ],
      },
    },
    components,
  });

  return <>{content}</>;
}
