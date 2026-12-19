import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu"

import { cn } from "../../lib/utils"
import {
  DropdownMenuGroup as ContextMenuGroup,
  DropdownMenuItem as ContextMenuItem,
  DropdownMenuLabel as ContextMenuLabel,
  DropdownMenuSeparator as ContextMenuSeparator,
} from "./dropdown-menu"
import { WindowEdges } from "./frame"

// The same window as dropdown-menu; only the anchor differs: the pointer, not a button.
const menuSurface =
  "z-50 max-h-(--available-height) min-w-48 rounded-control shadow-window origin-(--transform-origin) overflow-x-hidden overflow-y-auto bg-background p-1 text-body text-foreground duration-overlay outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-96 data-closed:animate-out data-closed:overflow-hidden data-closed:fade-out-0 data-closed:zoom-out-96"

function ContextMenu({ ...props }: ContextMenuPrimitive.Root.Props) {
  return <ContextMenuPrimitive.Root data-slot="context-menu" {...props} />
}

/**
 * The area that opens the menu: right click, a long press on touch, and
 * Shift+F10 or the Menu key on whatever is focused inside it, which opens the
 * menu under that element.
 */
function ContextMenuTrigger({
  onKeyDown,
  ...props
}: ContextMenuPrimitive.Trigger.Props) {
  return (
    <ContextMenuPrimitive.Trigger
      data-slot="context-menu-trigger"
      onKeyDown={(event) => {
        onKeyDown?.(event)
        const asked =
          event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey)
        if (!asked || event.defaultPrevented) return
        event.preventDefault()
        const target = event.target as HTMLElement
        const box = target.getBoundingClientRect()
        target.dispatchEvent(
          new MouseEvent("contextmenu", {
            bubbles: true,
            cancelable: true,
            clientX: box.left + Math.min(16, box.width / 2),
            clientY: box.bottom,
          })
        )
      }}
      {...props}
    />
  )
}

function ContextMenuContent({
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 0,
  className,
  ...props
}: ContextMenuPrimitive.Popup.Props &
  Pick<
    ContextMenuPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  >) {
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Positioner
        className="group/window isolate z-50 rounded-control outline-none"
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <ContextMenuPrimitive.Popup
          data-slot="context-menu-content"
          className={cn(menuSurface, className)}
          {...props}
        />
        <WindowEdges />
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  )
}

export {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
}
