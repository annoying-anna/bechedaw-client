import Link from "next/link";
import { Home, Search } from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-muted/20 px-4 py-16">
      <div className="mb-8">
        <BrandLogo />
      </div>

      <Card className="w-full max-w-lg space-y-5 p-8 text-center shadow-md sm:p-10">
        <Badge variant="outline" className="font-mono text-xs">
          Error 404
        </Badge>

        <div className="space-y-2">
          <p className="text-6xl font-bold tracking-tight text-primary sm:text-7xl">
            404
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Page Not Found
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            The listing or page you are looking for may have been sold, removed,
            or moved to a new address.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button asChild className="gap-2">
            <Link href="/">
              <Home className="h-4 w-4" />
              Return to Homepage
            </Link>
          </Button>
          <Button asChild variant="outline" className="gap-2">
            <Link href="/listings">
              <Search className="h-4 w-4" />
              Browse Listings
            </Link>
          </Button>
        </div>
      </Card>
    </main>
  );
}
