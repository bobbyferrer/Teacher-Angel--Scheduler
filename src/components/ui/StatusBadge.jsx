const variants = {
  available: { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500', label: 'Available'  },
  booked:    { cls: 'bg-gray-100   text-gray-600   border-gray-200',    dot: 'bg-gray-400',    label: 'Booked'     },
  pending:   { cls: 'bg-amber-50   text-amber-700  border-amber-200',   dot: 'bg-amber-500',   label: 'Pending'    },
  approved:  { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',dot: 'bg-emerald-500', label: 'Approved'   },
  rejected:  { cls: 'bg-red-50     text-red-700    border-red-200',     dot: 'bg-red-500',     label: 'Rejected'   },
  confirmed: { cls: 'bg-brand-50   text-brand-700  border-brand-200',   dot: 'bg-brand-500',   label: 'Confirmed'  },
}

export default function StatusBadge({ status }) {
  const v = variants[status] ?? { cls: 'bg-gray-100 text-gray-600 border-gray-200', dot: 'bg-gray-400', label: status }
  return (
    <span className={`badge ${v.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${v.dot}`} />
      {v.label}
    </span>
  )
}
