import Link from "next/link";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-violet-500 to-accent shadow-lg shadow-primary/30",
        className,
      )}
      aria-hidden
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-5 w-5 text-white"
        strokeWidth={2.4}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 7c0-1.1.9-2 2-2h9l5 4v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z" />
        <path d="M8 11h6M8 15h4" />
      </svg>
    </span>
  );
}

export function Logo({
  className,
  href = "/",
  showText = true,
}: {
  className?: string;
  href?: string;
  showText?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn("group flex items-center gap-2.5", className)}
    >
      <LogoMark className="transition-transform group-hover:scale-105" />
      {showText && (
        <span className="font-display text-lg font-bold tracking-tight">
          {APP_NAME.split(" ")[0]}
          <span className="text-primary"> {APP_NAME.split(" ")[1]}</span>
        </span>
      )}
    </Link>
  );
}
