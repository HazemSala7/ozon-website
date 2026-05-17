export default function Loading() {
  return (
    <main className="max-w-7xl mx-auto px-4 py-6 animate-pulse">
      <div className="h-4 w-48 bg-gray-200 rounded mb-4" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="flex flex-col gap-3">
          <div className="aspect-square bg-gray-200 rounded-xl" />
          <div className="flex gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="w-20 h-20 bg-gray-200 rounded-lg" />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <div className="h-8 w-3/4 bg-gray-200 rounded" />
          <div className="h-4 w-1/3 bg-gray-200 rounded" />
          <div className="h-10 w-40 bg-gray-200 rounded mt-2" />
          <div className="h-6 w-24 bg-gray-200 rounded-full" />
          <div className="h-4 w-1/4 bg-gray-200 rounded mt-4" />
          <div className="space-y-2">
            <div className="h-3 bg-gray-200 rounded" />
            <div className="h-3 bg-gray-200 rounded" />
            <div className="h-3 w-2/3 bg-gray-200 rounded" />
          </div>
          <div className="flex gap-2 mt-6 max-w-md">
            <div className="flex-1 h-11 bg-gray-200 rounded-lg" />
            <div className="w-11 h-11 bg-gray-200 rounded-lg" />
          </div>
        </div>
      </div>
    </main>
  );
}
