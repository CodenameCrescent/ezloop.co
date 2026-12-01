"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlobalPeriodFilter } from "@/components/GlobalPeriodFilter";
import { QuickAdd } from "@/components/QuickAdd";
import { ThemeToggleCompact } from "@/components/ThemeToggle";
import { pageHeaderFor } from "@/lib/pageHeaders";
import { useHeaderSlotHost } from "./HeaderSlots";

/**
 * The one page header, owned by the layout.
 *
 * It is mounted once and stays put while pages change beneath it: the title
 * and subtitle come from the route list (`src/lib/pageHeaders.ts`), and each
 * page adds what only it knows through the header slots. The point is the same
 * as it always was — the period filter sits in the SAME place on every screen,
 * so it stops being something to hunt for — but now no page can forget it or
 * draw a second one.
 *
 * Sticky to the top of the scrolling `<main>`, and translucent rather than
 * opaque, so the page visibly passes UNDER it instead of being clipped by an
 * invisible box. The blur keeps the title readable over whatever slides
 * beneath, and both colours come from the page token, so it is correct in dark
 * without a second rule. It carries no border — the shell has no lines in it
 * anywhere (DESIGN.md).
 */
export function AppHeader() {
  const spec = pageHeaderFor(usePathname());
  const { titleRef, metaRef, actionsRef, titleReplaced, primaryReplaced } = useHeaderSlotHost();
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  if (!spec) return null;

  return (
    <header className="sticky top-0 z-20 bg-[color:color-mix(in_srgb,var(--pl-bg)_82%,transparent)] backdrop-blur-xl">
      <div className="@container mx-auto w-full max-w-[1440px] px-4 pt-4 pb-4 sm:px-6 sm:pt-6">
        {/* Side by side only when the HEADER is wide enough, not the window. On
            a tablet the sidebar takes a third of the screen, so a window-width
            breakpoint put the title and the filter in one row that was ~560px
            of buttons in ~475px of room: the title squeezed to nothing and
            "This Year" and "Custom" sat off the right edge. */}
        <div className="flex flex-col gap-3 @4xl:flex-row @4xl:items-start @4xl:justify-between @4xl:gap-6">
          <div className="min-w-0">
            {/* Baseline-aligned, so the date sits ON the title's line rather than
                floating beside a taller word. It wraps below the title on a
                phone instead of truncating — a half-shown date range is worse
                than a second line. */}
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h1 className="t-title truncate text-[color:var(--pl-ink)]">
                {titleReplaced ? null : spec.title}
                <span ref={titleRef} />
              </h1>
              <p ref={metaRef} className="t-secondary shrink-0 empty:hidden" />
            </div>
            {spec.subtitle && <p className="t-secondary mt-1">{spec.subtitle}</p>}
          </div>

          {/* The filter is LAST so it sits flush to the right edge and lands on
              the same pixel on every screen. Ordered the other way it shifted a
              little from page to page as the action button's label changed
              width, which is exactly the hunting-for-it problem this solves. */}
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <div ref={actionsRef} className="contents" />
            {!primaryReplaced && (
              <Button onClick={() => setQuickAddOpen(true)}>
                <Plus className="h-4 w-4" />
                Quick Add
              </Button>
            )}
            {spec.period && <GlobalPeriodFilter />}
            {/* Phones have no sidebar, so this is the only place the appearance
                control can live and still be reachable from every screen. */}
            <ThemeToggleCompact className="-mr-1.5 sm:hidden" />
          </div>
        </div>
      </div>
      {!primaryReplaced && <QuickAdd open={quickAddOpen} onOpenChange={setQuickAddOpen} />}
    </header>
  );
}
