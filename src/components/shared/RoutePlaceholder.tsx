import Link from "next/link";
import { Button } from "@/components/ui/button";

interface RoutePlaceholderProps {
  title: string;
  description: string;
  route: string;
  section?: string;
}

export function RoutePlaceholder({
  title,
  description,
  route,
  section = "Placeholder",
}: RoutePlaceholderProps) {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-start justify-center gap-4 px-6 py-16">
      <span className="rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
        {section}
      </span>
      <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        {title}
      </h1>
      <p className="text-base text-muted-foreground">{description}</p>
      <p className="rounded-md bg-muted px-3 py-1.5 font-mono text-xs text-muted-foreground">
        Route: {route}
      </p>
      <div className="pt-2">
        <Button asChild variant="outline">
          <Link href="/">Back to Home</Link>
        </Button>
      </div>
    </section>
  );
}
