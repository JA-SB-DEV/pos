"use client"

import { motion, AnimatePresence, type Variants } from "framer-motion"
import { forwardRef, type ReactNode, type ComponentPropsWithoutRef } from "react"
import { cn } from "@/lib/utils"

// Fade animations
export const fadeIn: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
}

export const fadeInUp: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 20 },
}

export const fadeInDown: Variants = {
  initial: { opacity: 0, y: -20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
}

export const fadeInLeft: Variants = {
  initial: { opacity: 0, x: -20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
}

export const fadeInRight: Variants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 20 },
}

// Scale animations
export const scaleIn: Variants = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.9 },
}

export const popIn: Variants = {
  initial: { opacity: 0, scale: 0.8 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 25,
    },
  },
  exit: { opacity: 0, scale: 0.8 },
}

// Slide animations
export const slideInFromBottom: Variants = {
  initial: { y: "100%" },
  animate: { y: 0 },
  exit: { y: "100%" },
}

export const slideInFromTop: Variants = {
  initial: { y: "-100%" },
  animate: { y: 0 },
  exit: { y: "-100%" },
}

// Stagger children animations
export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
}

export const staggerItem: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 24,
    },
  },
}

// Card hover animation
export const cardHover: Variants = {
  initial: { scale: 1 },
  hover: {
    scale: 1.02,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 25,
    },
  },
  tap: { scale: 0.98 },
}

// Button press animation
export const buttonPress: Variants = {
  initial: { scale: 1 },
  tap: {
    scale: 0.95,
    transition: {
      type: "spring",
      stiffness: 500,
      damping: 30,
    },
  },
}

// Animated Components
interface MotionDivProps extends ComponentPropsWithoutRef<typeof motion.div> {
  children: ReactNode
}

export const FadeIn = forwardRef<HTMLDivElement, MotionDivProps>(({ children, className, ...props }, ref) => (
  <motion.div
    ref={ref}
    variants={fadeIn}
    initial="initial"
    animate="animate"
    exit="exit"
    transition={{ duration: 0.3 }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
))
FadeIn.displayName = "FadeIn"

export const FadeInUp = forwardRef<HTMLDivElement, MotionDivProps>(({ children, className, ...props }, ref) => (
  <motion.div
    ref={ref}
    variants={fadeInUp}
    initial="initial"
    animate="animate"
    exit="exit"
    transition={{ duration: 0.4, ease: [0.25, 0.4, 0.25, 1] }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
))
FadeInUp.displayName = "FadeInUp"

export const ScaleIn = forwardRef<HTMLDivElement, MotionDivProps>(({ children, className, ...props }, ref) => (
  <motion.div
    ref={ref}
    variants={scaleIn}
    initial="initial"
    animate="animate"
    exit="exit"
    transition={{ duration: 0.3, ease: [0.25, 0.4, 0.25, 1] }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
))
ScaleIn.displayName = "ScaleIn"

interface StaggerContainerProps extends MotionDivProps {
  delay?: number
  staggerDelay?: number
}

export const StaggerContainer = forwardRef<HTMLDivElement, StaggerContainerProps>(
  ({ children, className, delay = 0.1, staggerDelay = 0.1, ...props }, ref) => (
    <motion.div
      ref={ref}
      variants={{
        initial: {},
        animate: {
          transition: {
            staggerChildren: staggerDelay,
            delayChildren: delay,
          },
        },
      }}
      initial="initial"
      animate="animate"
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  ),
)
StaggerContainer.displayName = "StaggerContainer"

export const StaggerItem = forwardRef<HTMLDivElement, MotionDivProps>(({ children, className, ...props }, ref) => (
  <motion.div ref={ref} variants={staggerItem} className={className} {...props}>
    {children}
  </motion.div>
))
StaggerItem.displayName = "StaggerItem"

interface AnimatedCardProps extends MotionDivProps {
  hoverEffect?: boolean
}

export const AnimatedCard = forwardRef<HTMLDivElement, AnimatedCardProps>(
  ({ children, className, hoverEffect = true, ...props }, ref) => (
    <motion.div
      ref={ref}
      variants={hoverEffect ? cardHover : undefined}
      initial="initial"
      whileHover={hoverEffect ? "hover" : undefined}
      whileTap={hoverEffect ? "tap" : undefined}
      className={cn("cursor-pointer", className)}
      {...props}
    >
      {children}
    </motion.div>
  ),
)
AnimatedCard.displayName = "AnimatedCard"

interface AnimatedButtonProps extends ComponentPropsWithoutRef<typeof motion.button> {
  children: ReactNode
}

export const AnimatedButton = forwardRef<HTMLButtonElement, AnimatedButtonProps>(
  ({ children, className, ...props }, ref) => (
    <motion.button ref={ref} variants={buttonPress} initial="initial" whileTap="tap" className={className} {...props}>
      {children}
    </motion.button>
  ),
)
AnimatedButton.displayName = "AnimatedButton"

// Number counter animation
interface CountUpProps {
  from?: number
  to: number
  duration?: number
  className?: string
  formatter?: (value: number) => string
}

export function CountUp({
  from = 0,
  to,
  duration = 1.5,
  className,
  formatter = (v) => Math.round(v).toLocaleString(),
}: CountUpProps) {
  return (
    <motion.span className={className} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {formatter(to)}
      </motion.span>
    </motion.span>
  )
}

// Progress bar animation
interface AnimatedProgressProps {
  value: number
  className?: string
  indicatorClassName?: string
}

export function AnimatedProgress({ value, className, indicatorClassName }: AnimatedProgressProps) {
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-secondary", className)}>
      <motion.div
        className={cn("h-full bg-primary", indicatorClassName)}
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 1, ease: [0.25, 0.4, 0.25, 1] }}
      />
    </div>
  )
}

// Pulse animation for notifications
export function PulseIndicator({ className }: { className?: string }) {
  return (
    <span className={cn("relative flex h-3 w-3", className)}>
      <motion.span
        className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"
        animate={{
          scale: [1, 1.5, 1.5],
          opacity: [0.75, 0, 0],
        }}
        transition={{
          duration: 1.5,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeOut",
        }}
      />
      <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
    </span>
  )
}

// Shimmer effect for loading
export function ShimmerEffect({ className }: { className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-lg bg-muted", className)}>
      <motion.div
        className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent"
        animate={{ x: ["0%", "200%"] }}
        transition={{
          duration: 1.5,
          repeat: Number.POSITIVE_INFINITY,
          ease: "linear",
        }}
      />
    </div>
  )
}

// Float animation for icons
export function FloatingIcon({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      animate={{
        y: [0, -8, 0],
      }}
      transition={{
        duration: 3,
        repeat: Number.POSITIVE_INFINITY,
        ease: "easeInOut",
      }}
    >
      {children}
    </motion.div>
  )
}

// Re-export AnimatePresence for convenience
export { AnimatePresence, motion }
