import { ApiError } from "@/types/api-error"

type Props = {
  error: ApiError | null
}

export default function FormErrorPanel({ error }: Props) {
  if (!error) return null

  const visibleErrors = error.violations.slice(0, 3)

  return (
    <div className="rounded-md border border-red-300 bg-red-50 p-4">
      <h3 className="font-semibold text-red-700">
        {error.title}
      </h3>

      <ul className="mt-2 space-y-2">
        {visibleErrors.map((v, i) => (
          <li key={i}>
            <p className="text-sm text-red-600">{v.message}</p>
            {v.hint && (
              <p className="text-xs text-red-500">💡 {v.hint}</p>
            )}
          </li>
        ))}
      </ul>

      {error.violations.length > 3 && (
        <p className="mt-2 text-xs text-red-500">
          D’autres informations doivent être corrigées.
        </p>
      )}
    </div>
  )
}
