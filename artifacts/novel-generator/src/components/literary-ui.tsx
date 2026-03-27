import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export const Card = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-2xl border border-card-border bg-card/80 backdrop-blur-xl text-card-foreground shadow-sm shadow-black/5",
        className
      )}
      {...props}
    />
  )
);
Card.displayName = "Card";

export const Label = forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(
        "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-foreground/80 tracking-widest font-serif",
        className
      )}
      {...props}
    />
  )
);
Label.displayName = "Label";

export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[120px] w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-sm ring-offset-background placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-300 resize-none font-sans leading-relaxed",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export const Button = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'outline' }>(
  ({ className, variant = 'primary', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] h-12 px-8 py-2 tracking-widest font-serif",
          variant === 'primary' && "bg-primary text-primary-foreground hover:bg-primary/90 shadow-md shadow-primary/10 hover:shadow-lg hover:shadow-primary/20",
          variant === 'outline' && "border border-input bg-background hover:bg-muted hover:text-foreground",
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export const SegmentedControl = ({
  options,
  value,
  onChange,
  className
}: {
  options: readonly string[] | string[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) => {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {options.map((option) => {
        const isSelected = value === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={cn(
              "relative px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 font-sans outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isSelected ? "text-primary-foreground" : "text-foreground/70 hover:text-foreground hover:bg-muted/50"
            )}
          >
            {isSelected && (
              <motion.div
                layoutId={`segment-bg-${options.join('-')}`}
                className="absolute inset-0 bg-primary rounded-lg shadow-sm"
                initial={false}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10 tracking-wider">{option}</span>
          </button>
        );
      })}
    </div>
  );
};
