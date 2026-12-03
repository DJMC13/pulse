import { AnimatePresence, motion } from 'motion/react'
import AlertCard from '@/features/alerts/AlertCard'

export default function AlertList({ alerts, resolvingId, onResolve }) {
  return (
    <div className="space-y-3">
      <AnimatePresence initial={false} mode="popLayout">
        {alerts.map((alert) => (
          <motion.div
            key={alert.id}
            layout
            exit={{ opacity: 0, x: 24, scale: 0.97 }}
            transition={{ duration: 0.22 }}
          >
            <AlertCard
              alert={alert}
              busy={resolvingId === alert.id}
              onResolve={onResolve}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
