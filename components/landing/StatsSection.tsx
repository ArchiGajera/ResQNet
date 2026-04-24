'use client'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { useCountUp } from '@/hooks/useCountUp'

const STATS = [
  { value: 50000, suffix: '+', label: 'Users Protected',       icon: '🛡️' },
  { value: 1200,  suffix: '+', label: 'Emergencies Handled',   icon: '🚨' },
  { value: 98,    suffix: '%', label: 'Response Accuracy',     icon: '🎯' },
  { value: 142,   suffix: '+', label: 'Active Volunteers',     icon: '🙋' },
]

function AnimatedStat({ value, suffix }: { value: number; suffix: string }) {
  const count = useCountUp(value, 2200, 0)
  return <>{count.toLocaleString()}{suffix}</>
}

export default function StatsSection() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.3 })

  return (
    <section ref={ref} className="py-20 px-4 relative">
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map((s, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl p-6 text-center border border-white/5 hover:border-cyan-500/30 transition-all duration-300">
              <div className="text-3xl mb-2">{s.icon}</div>
              <div className="text-3xl md:text-4xl font-bold font-orbitron text-white">
                {inView ? <AnimatedStat value={s.value} suffix={s.suffix} /> : `0${s.suffix}`}
              </div>
              <p className="text-white/50 text-sm mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
