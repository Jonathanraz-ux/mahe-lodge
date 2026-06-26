'use client'

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="text-center py-20">
      <svg className="mx-auto h-12 w-12 text-red-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
      <h2 className="text-lg font-semibold text-slate-900 mb-2">Une erreur est survenue</h2>
      <p className="text-sm text-slate-500 mb-6">{error.message || 'Erreur inattendue'}</p>
      <button
        onClick={reset}
        className="admin-btn-primary"
      >
        Réessayer
      </button>
    </div>
  )
}
