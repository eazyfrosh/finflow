"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface AccordionContextValue {
  openItems: string[];
  toggle: (value: string) => void;
  type: "single" | "multiple";
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null);

function Accordion({
  type = "single",
  className,
  children,
}: {
  type?: "single" | "multiple";
  className?: string;
  children: React.ReactNode;
}) {
  const [openItems, setOpenItems] = React.useState<string[]>([]);
  const toggle = React.useCallback(
    (value: string) => {
      setOpenItems((prev) => {
        if (prev.includes(value)) return prev.filter((v) => v !== value);
        return type === "single" ? [value] : [...prev, value];
      });
    },
    [type],
  );
  return (
    <AccordionContext.Provider value={{ openItems, toggle, type }}>
      <div className={cn("divide-y divide-border", className)}>{children}</div>
    </AccordionContext.Provider>
  );
}

const ItemContext = React.createContext<{ value: string; open: boolean }>({
  value: "",
  open: false,
});

function AccordionItem({
  value,
  className,
  children,
}: {
  value: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ctx = React.useContext(AccordionContext);
  const open = ctx?.openItems.includes(value) ?? false;
  return (
    <ItemContext.Provider value={{ value, open }}>
      <div className={cn("py-1", className)}>{children}</div>
    </ItemContext.Provider>
  );
}

function AccordionTrigger({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const ctx = React.useContext(AccordionContext);
  const { value, open } = React.useContext(ItemContext);
  return (
    <button
      type="button"
      onClick={() => ctx?.toggle(value)}
      aria-expanded={open}
      className={cn(
        "flex w-full items-center justify-between py-4 text-left text-base font-medium transition-colors hover:text-primary",
        className,
      )}
    >
      {children}
      <ChevronDown
        className={cn(
          "h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300",
          open && "rotate-180 text-primary",
        )}
      />
    </button>
  );
}

function AccordionContent({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const { open } = React.useContext(ItemContext);
  return (
    <div
      className={cn(
        "grid transition-all duration-300 ease-out",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="overflow-hidden">
        <div className={cn("pb-4 text-muted-foreground", className)}>
          {children}
        </div>
      </div>
    </div>
  );
}

export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
};
