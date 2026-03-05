import Link from "next/link";

/**
 * Dashboard layout: fixed left sidebar (navy) + main content area (white).
 * Sidebar shows Hapana OKRs branding and nav links; content area renders the current page.
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-white">
      {/* Left sidebar — navy background, fixed width */}
      <aside
        className="w-56 shrink-0 bg-[#1B3A5C] text-white flex flex-col"
        aria-label="Dashboard navigation"
      >
        {/* Sidebar header with branding */}
        <div className="p-5 border-b border-white/10">
          <h1 className="text-lg font-semibold tracking-tight">
            Hapana OKRs
          </h1>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 p-3" aria-label="Main">
          <ul className="space-y-0.5">
            <li>
              <Link
                href="/dashboard"
                className="block rounded-md px-3 py-2 text-sm font-medium text-white/90 hover:bg-white/10 hover:text-white transition-colors"
              >
                Dashboard
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard/objectives"
                className="block rounded-md px-3 py-2 text-sm font-medium text-white/90 hover:bg-white/10 hover:text-white transition-colors"
              >
                Objectives
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard/teams"
                className="block rounded-md px-3 py-2 text-sm font-medium text-white/90 hover:bg-white/10 hover:text-white transition-colors"
              >
                Teams
              </Link>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main content area — white background, takes remaining width */}
      <main className="flex-1 overflow-auto bg-white">
        {children}
      </main>
    </div>
  );
}
