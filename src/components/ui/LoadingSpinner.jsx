export default function LoadingSpinner({ fullScreen = false, size = 'md', label = 'Loading…' }) {
  const sizes = { sm: 'h-4 w-4 border', md: 'h-7 w-7 border-2', lg: 'h-10 w-10 border-2' }
  const spinner = (
    <div className={`${sizes[size]} animate-spin rounded-full border-gray-200 border-t-brand-600`} />
  )
  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-gray-50 z-50">
        {spinner}
        <p className="text-xs text-gray-400 mt-3 font-medium">{label}</p>
      </div>
    )
  }
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      {spinner}
      <p className="text-xs text-gray-400">{label}</p>
    </div>
  )
}
