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
      className="min-h-12 w-full cursor-pointer rounded-full bg-[#ffd45e] px-6 text-lg font-bold text-[#4a1018] hover:bg-[#ffdf85] disabled:cursor-default disabled:opacity-50"
    >
      {children}
    </button>
  )
}

// Kırmızı tombala kartı görünümündeki form
export function KirmiziForm({ children, ...props }) {
  return (
    <form {...props} className="space-y-4 rounded-3xl bg-[#b3202c] p-6 shadow-[0_8px_0_#7d1220]">
      {children}
    </form>
  )
}
