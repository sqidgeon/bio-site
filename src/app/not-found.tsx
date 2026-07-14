export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0a] text-white p-4">
      <h1 className="text-6xl font-bold mb-4">404</h1>
      <p className="text-gray-400 mb-8">This profile doesn&apos;t exist.</p>
      <a href="/" className="text-blue-400 hover:underline text-sm">Go home</a>
    </div>
  )
}
