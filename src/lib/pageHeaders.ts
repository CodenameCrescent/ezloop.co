/**
 * What the layout's header says on each screen, keyed by route.
 *
 * Known from the URL alone, so the header is right on the first frame of a
 * navigation instead of flashing the last page's title until the new page
 * mounts. Anything that needs the page's own state — its buttons, a dynamic
 * name, the dates its figures cover — the page adds through the header slots
 * (`src/components/shell/HeaderSlots.tsx`).
 *
 * A route with no entry (the not-found page, dev galleries) draws no header.
 */
export interface PageHeaderSpec {
  title: string;
  subtitle?: string;
  /** Show the app-wide period filter. Off for pages where a range is meaningless. */
  period?: boolean;
}

const PAGE_HEADERS: Record<string, PageHeaderSpec> = {
  "/dashboard": { title: "Summary" },
  "/help": { title: "Help", subtitle: "How everything works" },
  "/integrations": { title: "Integrations", subtitle: "Connect your store and its orders come in by themselves" },
  "/settings": { title: "Settings", subtitle: "Preferences and your data" },
  "/settings/preferences": { title: "Preferences", subtitle: "Customise how Profit Loop looks and behaves" },

  "/money/assets": { title: "What you own", subtitle: "Big purchases still being used up, and what went to waste" },
  "/money/break-even": { title: "Break-even", subtitle: "How much you have to sell before the period stops costing you money" },
  "/money/budget": { title: "Budget", subtitle: "What you planned, against what actually happened" },
  "/money/cash-flow": { title: "Cash Flow", subtitle: "Money that actually moved — not profit." },
  "/money/owed": { title: "Money owed", subtitle: "Everything outstanding right now, in both directions" },
  "/money/profit-loss": { title: "Profit & Loss", subtitle: "Your profit ladder for the selected period." },

  "/insights": { title: "Insights", subtitle: "Answers first: what your money is doing, what changed, and what to do next." },
  "/insights/worth-having": { title: "What's worth having", subtitle: "Which clients and products actually make you money." },

  "/plan/action-plan": { title: "Action Plan", subtitle: "Recommended actions generated from plain-English insights." },
  "/plan/forecasts": { title: "Forecasts", subtitle: "Simple end-of-month projections based on the current pace." },
  "/plan/what-if": { title: "What-if", subtitle: "Try a decision before you make it — on one sale, or across a product." },

  "/reports/overview": { title: "Reports", subtitle: "Export profit summaries for your accountant or business partner" },

  "/record/transactions": { title: "Transactions", subtitle: "Every money movement — one unified ledger." },
  "/record/ad-spend": { title: "Ad spend", subtitle: "What you paid to bring customers in. It comes straight off your profit." },
  "/record/hours": { title: "Hours", subtitle: "Where everyone's time went this week." },
  "/record/recurring": {
    title: "Recurring",
    subtitle: "Subscriptions, rent, payroll, and any repeating money — posted automatically by the engine.",
  },

  "/setup/revenue": { title: "Revenue", subtitle: "Everything your business earns money from, and what each one costs you." },
  "/setup/expenses": { title: "Expense", subtitle: "The kinds of spending your business has — not the individual payments." },
  "/setup/people": { title: "People", subtitle: "Customers, vendors, and employees — with lifetime value derived from the ledger." },
  // The page replaces the title with the business's own word for these.
  "/setup/projects": { title: "Projects", subtitle: "What each one has earned, what it has cost, and what is left to bill" },
};

/**
 * The entry for a path: an exact match, else the nearest parent route — so
 * every `/insights/<tab>` shares the Insights header while
 * `/insights/worth-having`, which has its own page, keeps its own.
 */
export function pageHeaderFor(pathname: string | null): PageHeaderSpec | null {
  let path = (pathname ?? "/").replace(/\/+$/, "") || "/";
  while (path) {
    const spec = PAGE_HEADERS[path];
    if (spec) return { period: true, ...spec };
    const cut = path.lastIndexOf("/");
    if (cut <= 0) return null;
    path = path.slice(0, cut);
  }
  return null;
}
