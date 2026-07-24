import Link from "next/link";
import { Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";
import { AuroraBackground } from "@/components/marketing/aurora-background";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <AuroraBackground />
      <Logo />
      <h1 className="mt-12 font-display text-8xl font-extrabold gradient-text">
        404
      </h1>
      <h2 className="mt-4 text-2xl font-bold">Page not found</h2>
      <p className="mt-2 max-w-md text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
        Let&apos;s get you back on track.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button variant="gradient" size="lg" asChild>
          <Link href="/">
            <Home className="h-4 w-4" /> Back home
          </Link>
        </Button>
        <Button variant="outline" size="lg" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" /> Go to dashboard
          </Link>
        </Button>
      </div>
    </div>
  );
}
