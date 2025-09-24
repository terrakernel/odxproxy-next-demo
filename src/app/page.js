import Link from "next/link";

export default function Home() {
  return (
    <main className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold">ODX Demo</h1>
      </div>

      {/* Cards */}
      <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <li>
          <Link
            href="/partners"
            className="group block rounded-2xl border p-6 hover:shadow-md transition-shadow hover:-translate-y-0.5 transform"
            aria-label="Go to Partners"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border">
                <span className="text-lg">👥</span>
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold">Partners</h2>
                <p className="mt-1 text-sm text-gray-600 line-clamp-2">
                  Browse contacts and companies pulled from Odoo.
                </p>
              </div>
            </div>
          </Link>
        </li>

        <li>
          <Link
            href="/products"
            className="group block rounded-2xl border p-6 hover:shadow-md transition-shadow hover:-translate-y-0.5 transform"
            aria-label="Go to Products"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border">
                <span className="text-lg">📦</span>
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold">Products</h2>
                <p className="mt-1 text-sm text-gray-600 line-clamp-2">
                  See prices, stock, images, and details.
                </p>
              </div>
            </div>
          </Link>
        </li>

        <li>
          <Link
            href="/pos"
            className="group block rounded-2xl border p-6 hover:shadow-md transition-shadow hover:-translate-y-0.5 transform"
            aria-label="Go to POS"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border">
                <span className="text-lg">🧾</span>
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold">POS</h2>
                <p className="mt-1 text-sm text-gray-600 line-clamp-2">
                  Demo checkout, cart drawer, stock opname & manufacturing.
                </p>
              </div>
            </div>
          </Link>
        </li>
      </ul>
    </main>
  );
}
