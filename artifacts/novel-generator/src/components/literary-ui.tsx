import React, { forwardRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const Card = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-[1.75rem] border border-card-border/80 bg-card/86 text-card-foreground shadow-[0_24px_80px_rgba(74,43,24,0.10)] backdrop-blur-xl",
      className,
    )}
    {...props}
  />
));
Card.displayName = "Card";

export const Label = forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      "text-sm font-medium leading-none text-foreground/80 tracking-[0.22em] font-serif uppercase peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
      className,
    )}
    {...props}
  />
));
Label.displayName = "Label";

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[120px] w-full resize-none rounded-[1.25rem] border border-input/80 bg-background/70 px-4 py-3 text-sm font-sans leading-relaxed shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] ring-offset-background transition-all duration-300 placeholder:text-muted-foreground/60 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export const Button = forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "outline";
  }
>(({ className, variant = "primary", ...props }, ref) => {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex h-12 items-center justify-center whitespace-nowrap rounded-full px-7 py-2 text-sm font-medium tracking-[0.18em] font-serif ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
        variant === "primary" &&
          "bg-primary text-primary-foreground shadow-[0_12px_32px_rgba(54,33,21,0.18)] hover:-translate-y-0.5 hover:bg-primary/92 hover:shadow-[0_18px_40px_rgba(54,33,21,0.24)]",
        variant === "outline" &&
          "border border-input/80 bg-background/78 text-foreground hover:-translate-y-0.5 hover:bg-muted/75",
        className,
      )}
      {...props}
    />
  );
});
Button.displayName = "Button";

export const SegmentedControl = ({
  options,
  value,
  onChange,
  className,
}: {
  options: readonly string[] | string[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        "inline-flex flex-wrap gap-2 rounded-full border border-input/70 bg-background/55 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]",
        className,
      )}
    >
      {options.map((option) => {
        const isSelected = value === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={cn(
              "relative rounded-full px-4 py-2 text-sm font-medium font-sans outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring",
              isSelected
                ? "text-primary-foreground"
                : "text-foreground/70 hover:bg-muted/50 hover:text-foreground",
            )}
          >
            {isSelected && (
              <motion.div
                layoutId={`segment-bg-${options.join("-")}`}
                className="absolute inset-0 rounded-full bg-primary shadow-[0_8px_20px_rgba(54,33,21,0.2)]"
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
