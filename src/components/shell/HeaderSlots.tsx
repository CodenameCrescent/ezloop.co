"use client";

import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * The page's share of the layout's header.
 *
 * The header is drawn ONCE, by `AppLayout`, and stays mounted while the pages
 * under it change. What differs between pages comes from two places:
 *   · the route list (`src/lib/pageHeaders.ts`) — title, subtitle, filter —
 *     known from the URL alone, so it is right on the first frame;
 *   · these slots — anything that needs the page's own state, such as the
 *     button that opens the page's own dialog.
 *
 * A slot renders through a portal: its contents are drawn in the header but
 * still belong to the page's React tree, so they keep the page's hooks, state
 * and context, and vanish when the page unmounts. That is why this is not a
 * parallel `@header` route — a separate tree could not open the page's dialog.
 */

type SlotName = "title" | "meta" | "actions";
type Flag = "title" | "primary";

interface SlotsValue {
  targets: Record<SlotName, HTMLElement | null>;
  flags: Record<Flag, number>;
  setTarget: (name: SlotName, el: HTMLElement | null) => void;
  bump: (flag: Flag, by: 1 | -1) => void;
}

const SlotsContext = createContext<SlotsValue | null>(null);

export function HeaderSlotsProvider({ children }: { children: ReactNode }) {
  const [targets, setTargets] = useState<SlotsValue["targets"]>({ title: null, meta: null, actions: null });
  const [flags, setFlags] = useState<SlotsValue["flags"]>({ title: 0, primary: 0 });

  const setTarget = useCallback((name: SlotName, el: HTMLElement | null) => {
    setTargets((prev) => (prev[name] === el ? prev : { ...prev, [name]: el }));
  }, []);
  const bump = useCallback((flag: Flag, by: 1 | -1) => {
    setFlags((prev) => ({ ...prev, [flag]: prev[flag] + by }));
  }, []);

  const value = useMemo(() => ({ targets, flags, setTarget, bump }), [targets, flags, setTarget, bump]);
  return <SlotsContext.Provider value={value}>{children}</SlotsContext.Provider>;
}

function useSlots(): SlotsValue {
  const value = useContext(SlotsContext);
  if (!value) throw new Error("Header slots are only available inside AppLayout.");
  return value;
}

/** For the header itself: where each slot draws, and which defaults a page replaced. */
export function useHeaderSlotHost() {
  const { setTarget, flags } = useSlots();
  return {
    titleRef: useCallback((el: HTMLElement | null) => setTarget("title", el), [setTarget]),
    metaRef: useCallback((el: HTMLElement | null) => setTarget("meta", el), [setTarget]),
    actionsRef: useCallback((el: HTMLElement | null) => setTarget("actions", el), [setTarget]),
    titleReplaced: flags.title > 0,
    primaryReplaced: flags.primary > 0,
  };
}

/** Marks a default as replaced for as long as the slot that replaces it is mounted. */
function useFlag(flag: Flag | null) {
  const { bump } = useSlots();
  useLayoutEffect(() => {
    if (!flag) return;
    bump(flag, 1);
    return () => bump(flag, -1);
  }, [flag, bump]);
}

function Slot({ name, children }: { name: SlotName; children: ReactNode }) {
  const target = useSlots().targets[name];
  return target ? createPortal(children, target) : null;
}

/** Replaces the route's title — for names the URL cannot know (a business's own word for "Projects"). */
export function HeaderTitle({ children }: { children: ReactNode }) {
  useFlag("title");
  return <Slot name="title">{children}</Slot>;
}

/** One quiet fact on the title line — today, the window the figures cover. */
export function HeaderMeta({ children }: { children: ReactNode }) {
  return (
    <Slot name="meta">
      <span aria-hidden className="mr-2.5 text-[color:var(--pl-ink-3)]">
        ·
      </span>
      {children}
    </Slot>
  );
}

/**
 * Buttons left of the period filter. `primary` means the page brings its own
 * main action, so the header's default Quick Add steps aside.
 */
export function HeaderActions({ children, primary = false }: { children: ReactNode; primary?: boolean }) {
  useFlag(primary ? "primary" : null);
  return <Slot name="actions">{children}</Slot>;
}
