import { cn } from '@/utils/cn'

interface CardProps {
  children: React.ReactNode
  className?: string
  onClick?: () => void
  selected?: boolean
}

export function Card({ children, className, onClick, selected }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-white rounded-2xl border border-gray-100 shadow-sm p-5 transition-all',
        onClick && 'cursor-pointer hover:border-brand-300 hover:shadow-md',
        selected && 'border-brand-500 ring-2 ring-brand-200 shadow-md',
        className,
      )}
    >
      {children}
    </div>
  )
}

interface StatCardProps {
  label: string
  value: string | number
  icon: React.ReactNode
  color?: 'purple' | 'green' | 'blue' | 'orange'
}

const colorMap = {
  purple: 'bg-brand-50 text-brand-600',
  green:  'bg-emerald-50 text-emerald-600',
  blue:   'bg-blue-50 text-blue-600',
  orange: 'bg-orange-50 text-orange-600',
}

export function StatCard({ label, value, icon, color = 'purple' }: StatCardProps) {
  return (
    <Card>
      <div className="flex items-center gap-4">
        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', colorMap[color])}>
          {icon}
        </div>
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
        </div>
      </div>
    </Card>
  )
}
