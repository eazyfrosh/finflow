export function AuroraBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute inset-0 noise-bg opacity-40" />
      <div className="absolute -left-40 top-[-10%] h-[36rem] w-[36rem] animate-aurora rounded-full bg-primary/25 blur-[120px]" />
      <div className="absolute right-[-10%] top-[10%] h-[30rem] w-[30rem] animate-aurora rounded-full bg-accent/20 blur-[120px] [animation-delay:-6s]" />
      <div className="absolute bottom-[-10%] left-1/3 h-[28rem] w-[28rem] animate-aurora rounded-full bg-violet-500/20 blur-[120px] [animation-delay:-12s]" />
    </div>
  );
}
