export function Alan({ etiket, ...props }) {
  return (
    <label className="block space-y-1">
      <span>{etiket}</span>
      <input
        {...props}
        required
        className="block min-h-11 w-full rounded-lg bg-white px-3 text-base text-gray-900"
      />
    </label>
  )
}

export function AnaDugme({ children, ...props }) {
  return (
    <button
      {...props}
      className="min-h-11 w-full rounded-lg bg-red-600 px-4 font-semibold text-white disabled:opacity-50"
    >
      {children}
    </button>
  )
}
