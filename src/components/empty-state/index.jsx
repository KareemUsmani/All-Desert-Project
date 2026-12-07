function EmptyOrdersIllustration() {
  return (
    <svg viewBox="0 0 160 130" className="h-28 w-32" role="img" aria-label="Empty order box">
      <rect x="28" y="48" width="84" height="62" rx="2" fill="#F7CF21" />
      <rect x="28" y="48" width="84" height="18" rx="2" fill="#FBEBA0" />
      <path d="M62 48h16v24l-8-5-8 5z" fill="#3B82F6" />
      <circle cx="114" cy="95" r="19" fill="#FECACA" stroke="#EF4444" strokeWidth="4" />
      <circle cx="114" cy="95" r="12" fill="#FEE2E2" stroke="#EF4444" strokeWidth="2.5" />
      <circle cx="109" cy="92" r="2" fill="#7F1D1D" />
      <circle cx="119" cy="92" r="2" fill="#7F1D1D" />
      <path d="M108 101c2-3 10-3 12 0" stroke="#7F1D1D" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <line x1="128" y1="109" x2="141" y2="122" stroke="#EF4444" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

function EmptyCardsIllustration() {
  return (
    <svg viewBox="0 0 160 120" className="h-28 w-36" role="img" aria-label="No saved cards">
      <rect x="42" y="24" width="92" height="56" rx="7" fill="#10B981" transform="rotate(10 88 52)" />
      <circle cx="118" cy="48" r="6" fill="#FCD34D" transform="rotate(10 118 48)" />
      <rect x="24" y="44" width="104" height="62" rx="7" fill="#3B82F6" />
      <rect x="24" y="57" width="104" height="9" fill="#1E3A8A" opacity="0.55" />
      <rect x="34" y="78" width="24" height="11" rx="2" fill="#FBBF24" />
      <rect x="34" y="95" width="56" height="4" rx="2" fill="#BFDBFE" />
      <rect x="34" y="88" width="34" height="4" rx="2" fill="#BFDBFE" />
    </svg>
  )
}

function EmptyState({ variant = 'orders', title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      {variant === 'cards' ? <EmptyCardsIllustration /> : <EmptyOrdersIllustration />}
      <p className="mt-4 text-base font-medium text-gray-900">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-gray-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export default EmptyState
