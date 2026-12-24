/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
import PlanCard, { type PlanData } from './PlanCard'

interface PlanGridProps {
  plans: PlanData[]
  currency: 'ARS' | 'USD'
  isAnnual: boolean
  onSelectPlan: (plan: PlanData) => void
}

export default function PlanGrid({ plans, currency, isAnnual, onSelectPlan }: PlanGridProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
      {plans.map((plan, index) => (
        <PlanCard
          key={plan.id}
          plan={plan}
          index={index}
          currency={currency}
          isAnnual={isAnnual}
          onSelect={onSelectPlan}
        />
      ))}
    </div>
  )
}
