import Link from "next/link";

/**
 * Shown when the objective id in the URL does not exist (e.g. 404).
 */
export default function ObjectiveNotFound() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-gray-900">Objective not found</h1>
      <p className="mt-2 text-gray-600">
        The objective you’re looking for doesn’t exist or was removed.
      </p>
      <Link
        href="/dashboard/objectives"
        className="mt-4 inline-block text-sm font-medium text-[#1B3A5C] hover:underline"
      >
        ← Back to objectives
      </Link>
    </div>
  );
}
