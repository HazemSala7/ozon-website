export default function HomeLoading() {
  return (
    <main className="max-w-7xl mx-auto px-4 py-6">
      {/* Hero skeleton */}
      <div className="relative w-full h-48 sm:h-72 md:h-[420px] rounded-2xl overflow-hidden skeleton" />

      {/* Feature strip skeleton */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-4"
          >
            <div className="w-11 h-11 rounded-full skeleton" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-2/3 rounded skeleton" />
              <div className="h-2.5 w-1/2 rounded skeleton" />
            </div>
          </div>
        ))}
      </div>

      {/* Categories title */}
      <div className="flex items-center justify-between mt-10 mb-5">
        <div className="h-6 w-40 rounded skeleton" />
        <div className="h-4 w-20 rounded skeleton" />
      </div>

      {/* Categories strip */}
      <div className="flex gap-5 px-1 overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center min-w-[92px]">
            <div className="w-20 h-20 rounded-full skeleton" />
            <div className="h-3 w-16 rounded mt-3 skeleton" />
          </div>
        ))}
      </div>

      {/* Product grids */}
      {Array.from({ length: 2 }).map((_, s) => (
        <div key={s}>
          <div className="flex items-center justify-between mt-10 mb-5">
            <div className="h-6 w-48 rounded skeleton" />
            <div className="h-4 w-20 rounded skeleton" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 md:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-gray-200 overflow-hidden"
              >
                <div className="aspect-square skeleton" />
                <div className="p-4 space-y-2">
                  <div className="h-4 rounded skeleton" />
                  <div className="h-4 w-2/3 rounded skeleton" />
                  <div className="h-5 w-1/3 rounded mt-2 skeleton" />
                  <div className="flex gap-2 mt-3">
                    <div className="flex-1 h-10 rounded-lg skeleton" />
                    <div className="w-11 h-11 rounded-lg skeleton" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </main>
  );
}
