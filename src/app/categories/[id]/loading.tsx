export default function Loading() {
  return (
    <main className="max-w-7xl mx-auto px-4 py-6 animate-pulse">
      <div className="h-4 w-40 bg-gray-200 rounded mb-3" />
      <div className="h-8 w-64 bg-gray-200 rounded mb-6" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-xl border border-gray-200 overflow-hidden"
          >
            <div className="aspect-square bg-gray-200" />
            <div className="p-3 space-y-2">
              <div className="h-3 bg-gray-200 rounded" />
              <div className="h-3 w-2/3 bg-gray-200 rounded" />
              <div className="h-4 w-1/3 bg-gray-200 rounded mt-2" />
              <div className="flex gap-2 mt-2">
                <div className="flex-1 h-8 bg-gray-200 rounded-lg" />
                <div className="w-9 h-9 bg-gray-200 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
