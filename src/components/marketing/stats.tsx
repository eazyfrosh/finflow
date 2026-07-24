"use client";

import * as React from "react";
import { motion, useInView, animate } from "framer-motion";
import { Reveal } from "./reveal";

const stats = [
  { value: 128000, suffix: "+", label: "Documents generated" },
  { value: 12400, suffix: "+", label: "Active creators" },
  { value: 6, suffix: "", label: "Document types" },
  { value: 99.9, suffix: "%", label: "Uptime", decimals: 1 },
];

function Counter({
  value,
  suffix,
  decimals = 0,
}: {
  value: number;
  suffix: string;
  decimals?: number;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [display, setDisplay] = React.useState(0);

  React.useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(v),
    });
    return () => controls.stop();
  }, [inView, value]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.floor(display).toLocaleString();

  return (
    <span ref={ref}>
      {formatted}
      {suffix}
    </span>
  );
}

export function Stats() {
  return (
    <section className="relative py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="glass-strong grid grid-cols-2 gap-8 rounded-3xl p-10 lg:grid-cols-4">
            {stats.map((s) => (
              <motion.div key={s.label} className="text-center">
                <div className="font-display text-3xl font-extrabold gradient-text sm:text-4xl">
                  <Counter
                    value={s.value}
                    suffix={s.suffix}
                    decimals={s.decimals}
                  />
                </div>
                <div className="mt-2 text-sm text-muted-foreground">
                  {s.label}
                </div>
              </motion.div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
