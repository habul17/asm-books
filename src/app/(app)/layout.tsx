import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import {
  BottomTabs,
  BottomTabsView,
  Sidebar,
  SidebarLinks,
} from "@/components/layout/app-nav";
import { MobileHeaderGate } from "@/components/layout/mobile-header-gate";
import { RefreshButton } from "@/components/layout/refresh-button";
import { TopBarTitle } from "@/components/layout/top-bar-title";
import {
  ReminderBell,
  ReminderBellView,
} from "@/components/layout/reminder-bell";
import { viewerIsOwner } from "@/server/auth";

const Brand = () => (
  <Link href="/" aria-label="Home" className="shrink-0 text-foreground">
    {/* The letter A from the app icon, drawn in the text colour so it suits light and dark. */}
    <svg viewBox="0 0 32 32" className="size-8" fill="currentColor" aria-hidden>
      <path d="M15 4h2.4l7.6 20h-3.6L15.6 7.6 8.9 24H7.6z" />
      <path d="M10.8 16.6h8.8V18h-8.8zM6 24h5v1.2H6zm13.5 0H27v1.2h-7.5zM9 28h14v1H9z" />
    </svg>
  </Link>
);

/** The phone's top bar: the screen's name, refresh and the reminders bell. */
const MobileHeader = ({ title }: { title?: ReactNode }) => (
  <header className="glass-bar sticky top-0 z-30 border-b border-foreground/5 md:hidden print:hidden">
    <div className="flex h-14 items-center gap-3 px-4">
      <div className="min-w-0 flex-1">{title}</div>
      <div className="flex shrink-0 items-center gap-1">
        <RefreshButton />
        <Suspense fallback={<ReminderBellView count={0} />}>
          <ReminderBell />
        </Suspense>
      </div>
    </div>
  </header>
);

/** The side menu, without owner-only screens for staff. */
async function SidebarForViewer() {
  return <Sidebar isOwner={await viewerIsOwner()} />;
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative min-h-svh md:grid md:grid-cols-[16rem_minmax(0,1fr)] print:block print:min-h-0">
      {/* Soft colours behind the glass. They scroll with the page, so the shade shifts going down. */}
      <div aria-hidden className="app-backdrop pointer-events-none absolute inset-0 -z-10 print:hidden" />

      <aside className="sticky top-0 hidden h-svh p-3 pr-0 md:flex print:hidden">
        <div className="glass flex min-h-0 flex-1 flex-col gap-6 overflow-x-hidden overflow-y-auto rounded-3xl px-3 py-4">
          <div className="flex items-center justify-between gap-2 pr-1 pl-3">
            <Brand />
            <div className="flex items-center gap-1">
              <RefreshButton />
              <Suspense fallback={<ReminderBellView count={0} />}>
                <ReminderBell />
              </Suspense>
            </div>
          </div>
          <Suspense fallback={<SidebarLinks pathname={null} isOwner={false} />}>
            <SidebarForViewer />
          </Suspense>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <Suspense fallback={<MobileHeader />}>
          <MobileHeaderGate>
            <MobileHeader title={<TopBarTitle />} />
          </MobileHeaderGate>
        </Suspense>
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 pt-6 pb-28 md:px-8 md:pt-8 md:pb-10 lg:px-12 lg:pt-10 print:p-0">
          {children}
        </main>
      </div>

      <Suspense fallback={<BottomTabsView pathname={null} />}>
        <BottomTabs />
      </Suspense>
    </div>
  );
}
