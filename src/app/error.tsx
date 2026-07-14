'use client'

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0a] text-white p-4">
      <h1 className="text-2xl font-bold mb-4">Something went wrong</h1>
      <p className="text-gray-400 mb-6">{error.message}</p>
      <button onClick={reset} className="px-6 py-2 bg-white text-black rounded-xl font-medium">
        Try again
      </button>
    </div>
  )
}
