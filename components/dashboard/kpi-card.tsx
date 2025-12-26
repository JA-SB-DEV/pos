"use client"

import { cn } from "@/lib/utils"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { motion } from "framer-motion"

interface KPICardProps {
  title: string
  value: string | number
  change?: number
  changeLabel?: string
  icon?: LucideIcon
  variant?: "blue" | "green" | "amber" | "purple" | "default"
  loading?: boolean
  index?: number
}

export function KPICard({
  title,
  value,
  change,
  changeLabel = "vs mes anterior",
  icon: Icon,
  variant = "default",
  loading = false,
  index = 0,
}: KPICardProps) {
  const variantStyles = {
    blue: "kpi-blue",
    green: "kpi-green",
    amber: "kpi-amber",
    purple: "kpi-purple",
    default: "",
  }

  const iconBgStyles = {
    blue: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    green: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    purple: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    default: "bg-muted text-muted-foreground",
  }

  if (loading) {
    return (
      <div className={cn("card-premium p-6", variantStyles[variant])}>
        <div className="flex items-center justify-between mb-4">
          <div className="skeleton h-4 w-24" />
          <div className="skeleton h-10 w-10 rounded-xl" />
        </div>
        <div className="skeleton h-8 w-32 mb-2" />
        <div className="skeleton h-4 w-20" />
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.1,
        ease: [0.25, 0.4, 0.25, 1],
      }}
      whileHover={{
        y: -4,
        transition: { duration: 0.2 },
      }}
      className={cn("card-premium p-6 group cursor-default card-glow", variantStyles[variant])}
    >
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        {Icon && (
          <motion.div
            className={cn("h-10 w-10 rounded-xl flex items-center justify-center", iconBgStyles[variant])}
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <Icon className="h-5 w-5" />
          </motion.div>
        )}
      </div>

      <motion.p
        className="text-2xl lg:text-3xl font-bold tracking-tight mb-2"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: index * 0.1 + 0.2, type: "spring", stiffness: 200 }}
      >
        {value}
      </motion.p>

      {change !== undefined && (
        <motion.div
          className="flex items-center gap-2 text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: index * 0.1 + 0.3 }}
        >
          <span
            className={cn(
              "flex items-center gap-1 font-medium",
              change > 0
                ? "text-emerald-600 dark:text-emerald-400"
                : change < 0
                  ? "text-red-600 dark:text-red-400"
                  : "text-muted-foreground",
            )}
          >
            {change > 0 ? (
              <TrendingUp className="h-4 w-4" />
            ) : change < 0 ? (
              <TrendingDown className="h-4 w-4" />
            ) : (
              <Minus className="h-4 w-4" />
            )}
            {change > 0 ? "+" : ""}
            {change}%
          </span>
          <span className="text-muted-foreground">{changeLabel}</span>
        </motion.div>
      )}
    </motion.div>
  )
}
