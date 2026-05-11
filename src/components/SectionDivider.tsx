import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SectionDividerProps {
  variant?: 'cross' | 'dove' | 'ornament' | 'waves' | 'simple';
  className?: string;
}

const SectionDivider = ({ variant = 'simple', className }: SectionDividerProps) => {
  const renderDivider = () => {
    switch (variant) {
      case 'cross':
        return (
          <div className="flex items-center justify-center gap-4 max-w-md mx-auto">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-primary/40 to-primary/60" />
            <svg className="w-6 h-6 text-primary" viewBox="0 0 24 24" fill="currentColor">
              <path d="M11 2v8H3v2h8v10h2V12h8v-2h-8V2h-2z" />
            </svg>
            <div className="flex-1 h-px bg-gradient-to-l from-transparent via-primary/40 to-primary/60" />
          </div>
        );

      case 'dove':
        return (
          <div className="flex items-center justify-center gap-4 max-w-md mx-auto">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-primary/40 to-primary/60" />
            <svg className="w-8 h-8 text-primary" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.5 2c-1.5 0-3 .5-4.2 1.4C7.5 4 6.9 5 6.5 6c-.4 1-.5 2.1-.3 3.2.2 1.1.6 2.1 1.3 3L12 17l4.5-4.8c.7-.9 1.1-1.9 1.3-3 .2-1.1.1-2.2-.3-3.2-.4-1-1-2-1.8-2.6C14.5 2.5 13.5 2 12 2h.5zm0 2c1 0 1.8.3 2.5.8.7.5 1.1 1.2 1.4 1.9.3.8.3 1.6.2 2.4-.1.8-.4 1.5-.9 2.1L12.5 15l-3.2-3.8c-.5-.6-.8-1.3-.9-2.1-.1-.8-.1-1.6.2-2.4.3-.7.7-1.4 1.4-1.9.7-.5 1.5-.8 2.5-.8z" />
              <path d="M2 9c1.5 1 3.5 1.5 5 1l-1 2c-2-.5-4-1.5-5-3l1 0zm20 0c-1.5 1-3.5 1.5-5 1l1 2c2-.5 4-1.5 5-3l-1 0z" />
            </svg>
            <div className="flex-1 h-px bg-gradient-to-l from-transparent via-primary/40 to-primary/60" />
          </div>
        );

      case 'ornament':
        return (
          <div className="flex items-center justify-center gap-3 max-w-lg mx-auto">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent to-primary/50" />
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
              <div className="w-2 h-2 rounded-full bg-primary/60" />
              <svg className="w-4 h-4 text-primary" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L9.5 9.5 2 12l7.5 2.5L12 22l2.5-7.5L22 12l-7.5-2.5L12 2z" />
              </svg>
              <div className="w-2 h-2 rounded-full bg-primary/60" />
              <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
            </div>
            <div className="flex-1 h-px bg-gradient-to-l from-transparent to-primary/50" />
          </div>
        );

      case 'waves':
        return (
          <div className="max-w-md mx-auto">
            <svg className="w-full h-6 text-primary/40" viewBox="0 0 200 20" preserveAspectRatio="none">
              <path
                d="M0 10 Q 25 0, 50 10 T 100 10 T 150 10 T 200 10"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </div>
        );

      case 'simple':
      default:
        return (
          <div className="max-w-xs mx-auto">
            <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
          </div>
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6 }}
      className={cn("py-4 md:py-8", className)}
    >
      {renderDivider()}
    </motion.div>
  );
};

export default SectionDivider;
