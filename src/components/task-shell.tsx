"use client"

import type { ReactNode } from "react"
import {
  BottomCorners,
  LegalLinks,
  TopCorners,
  useColumnUnderCorners,
} from "@/components/corners"
import { cn } from "@/lib/utils"

/** The width of the page's column, for a page that lays itself out with `fill`. */
export function pageWidth(wide: boolean) {
  return wide ? "max-w-6xl" : "max-w-xl lg:max-w-3xl 2xl:max-w-5xl"
}

export function TaskShell({
  title,
  description,
  actions,
  crumb,
  titleActions,
  children,
  wide = false,
  lang = "en",
  home,
  titleHidden = false,
  fill = false,
}: {
  title: string
  /** Where the mark goes; www.zyx.tw by default. */
  home?: string
  /** The title is for screen readers only: the corners already say where the page is. */
  titleHidden?: boolean
  /** The page's own element fills the whole page between the corners and lays out its column with `pageWidth`. */
  fill?: boolean
  description?: string
  actions?: ReactNode
  /** Where the page is, top left after the mark. */
  crumb?: ReactNode
  /** The page's buttons, on the title's row. */
  titleActions?: ReactNode
  children: ReactNode
  wide?: boolean
  lang?: "en" | "zh-TW"
}) {
  const chinese = lang === "zh-TW"
  // Where the column clears the corners (a wide screen) all four stay fixed
  // and clear; where it runs under them the top ones sit on a solid band and
  // the bottom ones close the page.
  const under = useColumnUnderCorners()
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#task"
        className="fixed top-5 left-20 z-60 -translate-y-24 rounded-control bg-background px-3 py-2 text-body focus:translate-y-0"
      >
        {chinese ? "跳至主要內容" : "Skip to content"}
      </a>
      <TopCorners
        scrolls={under}
        home={home}
        crumb={crumb ?? "nas"}
        nav={
          actions && (
            <nav
              aria-label={chinese ? "任務操作" : "Task actions"}
              className="flex max-w-[calc(100vw-6.25rem)] items-center gap-4"
            >
              {actions}
            </nav>
          )
        }
      />
      <main
        id="task"
        tabIndex={-1}
        className={cn(
          "mx-auto w-full flex-1 outline-none",
          fill
            ? "flex flex-col"
            : cn("px-(--gutter) pt-30 pb-25", pageWidth(wide))
        )}
      >
        {titleHidden ? (
          <h1 className="sr-only">{title}</h1>
        ) : (
          <div className="mb-10 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-headline font-medium tracking-tight">
                {title}
              </h1>
              {description && (
                <p className="mt-3 text-body text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
            {titleActions && <div className="flex gap-3">{titleActions}</div>}
          </div>
        )}
        {children}
      </main>
      <BottomCorners scrolls={under} links={<LegalLinks />} />
    </div>
  )
}
