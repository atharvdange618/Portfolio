"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { GraphArrow } from "@/components/ui/graph-arrow"
import {
  childItems,
  defineItem,
  Graph,
  GraphBody,
  isHost,
  childNodes,
  childrenOf,
  listItems,
  paragraphsOf,
  textOf,
  type GraphFrame,
} from "@/components/ui/graph-frame"
import {
  fadeUp,
  staggerList,
  toneClass as paletteTone,
  type GraphPalette,
  graphViewport,
} from "@/lib/graph-motion"
import { cn } from "@/lib/utils"

type FlowTone = "default" | "accent" | "muted"

type FlowNode = {
  label: string
  tone?: FlowTone
  stretch?: boolean
}

type FlowRow = {
  nodes: FlowNode[]
}

type PathProps = {
  children?: React.ReactNode
}

type GraphFlowProps = {
  title?: string
  /** Data form. Or write `<Path>` children. */
  rows?: FlowRow[]
  children?: React.ReactNode
  palette?: GraphPalette
  corner?: string
  frame?: GraphFrame
  className?: string
}

/**
 * One row of the flow. Markdown:
 *
 * ```mdx
 * <GraphFlow title="PUBLISH">
 *
 * write → review → **ship**
 *
 * </GraphFlow>
 * ```
 *
 * Split on `→` or `->`. Bold is the accent node, italic recedes.
 */
const Path = defineItem<PathProps>("Path")

function parseRows(children: React.ReactNode): FlowRow[] {
  const rows: FlowRow[] = []
  let nodes: FlowNode[] = []
  let label = ""
  let tone: FlowTone | undefined

  function finishNode() {
    if (label.trim()) {
      nodes.push({ label: label.trim(), tone })
    }
    label = ""
    tone = undefined
  }

  function finishRow() {
    finishNode()
    if (nodes.length > 0) {
      rows.push({ nodes })
      nodes = []
    }
  }

  function append(text: string, emphasis?: FlowTone) {
    label += text
    if (text.trim() && emphasis) {
      tone ??= emphasis
    }
  }

  function read(content: React.ReactNode, emphasis?: FlowTone) {
    for (const child of childNodes(content)) {
      if (typeof child === "string" || typeof child === "number") {
        const parts = String(child).split(/(\r?\n|→|->|—>|=>)/)
        for (const [index, part] of parts.entries()) {
          if (index % 2 === 0) {
            append(part, emphasis)
          } else if (part.endsWith("\n")) {
            finishRow()
          } else {
            finishNode()
          }
        }
      } else if (React.isValidElement(child)) {
        if (isHost(child, "br")) {
          finishRow()
        } else if (isHost(child, "code")) {
          append(textOf(child), emphasis)
        } else if (isHost(child, ["strong", "b"])) {
          read(childrenOf(child), emphasis ?? "accent")
        } else if (isHost(child, ["em", "i"])) {
          read(childrenOf(child), emphasis ?? "muted")
        } else {
          read(childrenOf(child), emphasis)
        }
      }
    }
  }

  read(children)
  finishRow()
  return rows
}

function rowsOf(children: React.ReactNode): FlowRow[] {
  const tagged = childItems(children, Path)
  if (tagged.length > 0) {
    return tagged.flatMap((path) => parseRows(path.children))
  }

  const listed = listItems(children)
  if (listed.length > 0) {
    return listed.flatMap((item) => parseRows(childrenOf(item)))
  }

  const paragraphs = paragraphsOf(children)
  if (paragraphs.length > 0) {
    return paragraphs.flatMap((paragraph) => parseRows(childrenOf(paragraph)))
  }

  return parseRows(children)
}

/** Keeps ordinary words whole; longer tokens may still break anywhere. */
function longestWord(label: string): number {
  const longest = Math.max(0, ...label.split(/\s+/).map((word) => word.length))
  return longest <= 12 ? longest : 0
}

function nodeTone(palette: GraphPalette | undefined): Record<FlowTone, string> {
  return {
    default: "text-foreground",
    accent: paletteTone(palette, "primary"),
    muted: paletteTone(palette, "secondary"),
  }
}

function GraphFlow({
  title,
  rows: rowsProp,
  children,
  palette,
  corner,
  frame,
  className,
}: GraphFlowProps) {
  const reduce = useReducedMotion()
  const item = fadeUp(reduce)
  const list = staggerList(reduce, 0.08)
  const tones = nodeTone(palette)
  const rows = rowsProp ?? rowsOf(children)

  return (
    <Graph title={title} className={className} corner={corner} frame={frame}>
      <GraphBody className="flex flex-col gap-7">
        <motion.div
          className="flex flex-col gap-7"
          initial={reduce ? false : "hidden"}
          variants={list}
          viewport={graphViewport}
          whileInView="show"
        >
          {rows.map((row, rowIndex) => (
            <motion.div
              key={rowIndex}
              className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 sm:flex-nowrap"
              variants={item}
            >
              {row.nodes.map((node, nodeIndex) => {
                const tone = node.tone ?? "default"
                const live = tone === "accent"

                return (
                  <div
                    key={`${node.label}-${nodeIndex}`}
                    className={cn(
                      "flex min-w-0 items-center gap-3 sm:min-w-min",
                      node.stretch && "min-w-16 flex-1"
                    )}
                  >
                    {nodeIndex > 0 ? (
                      <GraphArrow
                        accent={live}
                        stretch={node.stretch}
                        className="shrink-0 whitespace-nowrap"
                      />
                    ) : null}
                    <span
                      className={cn("min-w-0 wrap-anywhere", tones[tone])}
                      style={{ minWidth: `${longestWord(node.label)}ch` }}
                    >
                      {node.label}
                    </span>
                  </div>
                )
              })}
            </motion.div>
          ))}
        </motion.div>
      </GraphBody>
    </Graph>
  )
}

export { GraphFlow, Path }
export type { FlowNode, FlowRow, GraphFlowProps, PathProps }
