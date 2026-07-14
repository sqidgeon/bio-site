export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-white">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <div className="w-24 h-24 rounded-full bg-white/10" />
        <div className="h-6 w-32 rounded bg-white/10" />
        <div className="h-4 w-48 rounded bg-white/10" />
      </div>
    </div>
  )
}
