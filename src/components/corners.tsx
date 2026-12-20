import type * as React from "react"

import {
  type At,
  CornerScope,
  CornerTip,
  useColumnUnderCorners,
} from "./corner-tip"
import { ZyxMark } from "./zyx-mark"

import { cn } from "../lib/utils"

export { CornerTip, useColumnUnderCorners }

/*
 * The frame every zyx.tw site shares: the logo top left, the page nav top
 * right, secondary links bottom left and the copyright bottom right. Each
 * corner is fixed 12px in from the viewport's corner. All corners use
 * text-body (16px on 24px lines). An item in a corner
 * can carry a tip (`CornerTip`), which opens toward the page.
 */

const AT: Record<At, string> = {
  "top-left": "top-3 left-3",
  "top-right": "top-3 right-3",
  "bottom-left": "bottom-3 left-3",
  "bottom-right": "right-3 bottom-3",
}

/**
 * Text links in a corner: muted, lit on hover and for the current page. The
 * hit area reaches 8 px past the text on either side and stays 24 px tall
 * for both header and footer text, centered on the text line.
 */
export const cornerLink =
  "relative uppercase text-muted-foreground outline-offset-4 transition-colors after:absolute after:-inset-x-2 after:top-1/2 after:h-6 after:-translate-y-1/2 hover:text-foreground focus-visible:outline-2 aria-[current=page]:text-foreground"

/** The tips on Privacy and Terms, which www.zyx.tw's own links share. */
export const LEGAL_TIPS = {
  privacy: "What every zyx.tw site stores and logs",
  terms: "The rules for every zyx.tw site",
}

/**
 * Privacy and Terms, which every zyx.tw site shares at www.zyx.tw. They lead
 * the bottom left corner; the labels and their tips follow the site's
 * language.
 */
export function LegalLinks({
  labels = { privacy: "Privacy", terms: "Terms" },
  tips = LEGAL_TIPS,
}: {
  labels?: { privacy: string; terms: string }
  tips?: { privacy: string; terms: string }
}) {
  return (
    <>
      <CornerTip tip={tips.privacy}>
        <a href="https://www.zyx.tw/privacy" className={cornerLink}>
          {labels.privacy}
        </a>
      </CornerTip>
      <CornerTip tip={tips.terms}>
        <a href="https://www.zyx.tw/terms" className={cornerLink}>
          {labels.terms}
        </a>
      </CornerTip>
    </>
  )
}

/** One corner of the viewport. A page can fill one the layout leaves empty. */
export function Corner({
  at,
  className,
  ...props
}: React.ComponentProps<"div"> & { at: At }) {
  return (
    <CornerScope at={at}>
      <div
        className={cn(
          "fixed z-50 flex items-center gap-4 text-body text-foreground",
          AT[at],
          className
        )}
        {...props}
      />
    </CornerScope>
  )
}

/*
 * `className` goes on each corner rather than on the <header> or
 * <footer> around them: an entrance animation there would leave a transform
 * on the wrapper, and a transformed ancestor becomes the box that fixed
 * elements are placed in, which pulls the corners off the viewport's.
 */

/**
 * The top corners: the zyx mark, which mirrors itself on hover, and the page
 * nav. The mark links to `home`: "/" on www.zyx.tw, www.zyx.tw everywhere
 * else. Its tip says where: "Home" or the host.
 */
export function TopCorners({
  home = "https://www.zyx.tw",
  label = "zyx.tw",
  markTip = home.startsWith("/") ? "Home" : new URL(home).host,
  nav,
  crumb,
  scrolls = false,
  className,
}: {
  home?: string
  /** The mark's accessible name. */
  label?: string
  markTip?: React.ReactNode
  nav?: React.ReactNode
  /** Where the page is, after the mark, as a breadcrumb. */
  crumb?: React.ReactNode
  /** The page scrolls: the corners stay fixed over a solid band. */
  scrolls?: boolean
  /** On each corner, e.g. an entrance animation or a theme scope. */
  className?: string
}) {
  const corner = className
  return (
    /* A solid band of the page color, never a fade, keeps the fixed corners
       readable over the content scrolling under them: the gutter, a line and
       the gutter again (ui.zyx.tw's h-corner-band). */
    <header
      data-slot="corner-band"
      className={cn(
        scrolls && "fixed inset-x-0 top-0 z-50 h-corner-band bg-background"
      )}
    >
      <Corner at="top-left" className={cn(crumb ? "gap-2" : undefined, corner)}>
        <CornerTip tip={markTip}>
          <a
            href={home}
            aria-label={label}
            className="group rounded-control outline-offset-4 focus-visible:outline-2"
          >
            {/* 20 px tall, the corners' line height. */}
            <ZyxMark className="h-5 w-auto group-hover:-scale-x-100 motion-safe:transition-transform motion-safe:duration-overlay" />
          </a>
        </CornerTip>
        {crumb &&
          (typeof crumb === "string" ? (
            <p className="flex min-w-0 gap-2">
              <span aria-hidden="true" className="text-muted-foreground">
                /
              </span>
              <span aria-current="page" className="truncate uppercase">
                {crumb}
              </span>
            </p>
          ) : (
            crumb
          ))}
      </Corner>
      {nav && (
        <Corner at="top-right" className={corner}>
          {nav}
        </Corner>
      )}
    </header>
  )
}

/**
 * The bottom corners: secondary links (privacy, source, Markdown) and the
 * copyright, whose tip names its holder. On a narrow screen the links wrap
 * upward instead of running into the copyright. With `scrolls` they are the
 * page's last line instead: in the flow, 12px from the bottom, pushed down
 * by `mt-auto` when the page sits in a `flex min-h-dvh flex-col` box.
 */
export function BottomCorners({
  links,
  copyrightTip = "zyx",
  scrolls = false,
  className,
}: {
  links?: React.ReactNode
  copyrightTip?: React.ReactNode
  /** The page scrolls: the corners are its last line, not fixed over it. */
  scrolls?: boolean
  /** On each corner, e.g. an entrance animation or a theme scope. */
  className?: string
}) {
  const year = new Date().getFullYear()
  /* A prerendered page keeps the year it was built in; a client render in a
     later year leaves that text rather than tearing the tree down over one
     number. */
  const copyright = (
    <CornerTip tip={copyrightTip}>
      <p
        className="text-muted-foreground tabular-nums"
        suppressHydrationWarning
      >
        © {year}
      </p>
    </CornerTip>
  )

  if (scrolls) {
    return (
      <footer className="mt-auto flex items-end gap-5 px-(--gutter) pb-(--gutter) text-body text-foreground">
        {links && (
          <CornerScope at="bottom-left">
            <div
              className={cn(
                "flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1",
                className
              )}
            >
              {links}
            </div>
          </CornerScope>
        )}
        <CornerScope at="bottom-right">
          <div className={cn("ml-auto flex items-center", className)}>
            {copyright}
          </div>
        </CornerScope>
      </footer>
    )
  }

  return (
    <footer>
      {links && (
        // Ends 124px from the right edge: the copyright, its inset and a
        // 20px gap.
        <Corner
          at="bottom-left"
          className={cn("right-31 flex-wrap gap-y-1", className)}
        >
          {links}
        </Corner>
      )}
      <Corner at="bottom-right" className={className}>
        {copyright}
      </Corner>
    </footer>
  )
}
