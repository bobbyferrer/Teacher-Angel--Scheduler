const colorMap = {
  blue:    { ring: 'ring-brand-100',   icon: 'bg-brand-50   text-brand-600',   num: 'text-gray-900' },
  emerald: { ring: 'ring-emerald-100', icon: 'bg-emerald-50 text-emerald-600', num: 'text-gray-900' },
  amber:   { ring: 'ring-amber-100',   icon: 'bg-amber-50   text-amber-600',   num: 'text-gray-900' },
  violet:  { ring: 'ring-violet-100',  icon: 'bg-violet-50  text-violet-600',  num: 'text-gray-900' },
  rose:    { ring: 'ring-rose-100',    icon: 'bg-rose-50    text-rose-600',    num: 'text-gray-900' },
  zinc:    { ring: 'ring-gray-100',    icon: 'bg-gray-100   text-gray-500',    num: 'text-gray-900' },
}

export default function StatCard({ label, value, icon, color = 'blue', sublabel }) {
  const c = colorMap[color] ?? colorMap.blue
  return (
    <div className="card p-5 hover:shadow-card-hover transition-all duration-200 group">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-widest leading-none mb-3">{label}</p>
          <p className={`text-2xl font-semibold tabular-nums tracking-tight ${c.num}`}>{value}</p>
          {sublabel && <p className="text-xs text-gray-400 mt-1">{sublabel}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ring-1 ${c.icon} ${c.ring} group-hover:scale-105 transition-transform duration-200`}>
          {icon}
        </div>
      </div>
    </div>
  )
}
