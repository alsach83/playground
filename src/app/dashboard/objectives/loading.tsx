/**
 * Loading skeleton for the objectives page while data is fetched.
 */
export default function ObjectivesLoading() {
  return (
    <div className="p-8">
      <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
      <div className="mt-2 h-4 w-72 animate-pulse rounded bg-gray-100" />

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="h-10 w-32 animate-pulse rounded-lg bg-gray-200" />
        <div className="h-10 w-36 animate-pulse rounded-lg bg-gray-200" />
        <div className="ml-auto h-10 w-36 animate-pulse rounded-lg bg-gray-200" />
      </div>

      <ul className="mt-6 grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <li
            key={i}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div className="h-5 w-3/4 animate-pulse rounded bg-gray-200" />
            <div className="mt-2 flex gap-2">
              <div className="h-4 w-24 animate-pulse rounded bg-gray-100" />
              <div className="h-4 w-20 animate-pulse rounded bg-gray-100" />
            </div>
            <div className="mt-3 h-5 w-20 animate-pulse rounded-full bg-gray-100" />
            <div className="mt-3 h-2 w-full animate-pulse rounded-full bg-gray-200" />
          </li>
        ))}
      </ul>
    </div>
  );
}
