import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "./EmptyState";

export function Error500() {
  return (
    <div className="container mx-auto px-4 py-16">
      <EmptyState
        icon={<AlertCircle className="h-16 w-16" />}
        title="Błąd serwera"
        description="Wystąpił błąd po stronie serwera. Spróbuj ponownie za chwilę."
        action={
          <div className="flex gap-4">
            <Button onClick={() => window.location.reload()}>Odśwież stronę</Button>
            <Button variant="outline" asChild>
              <a href="/">Wróć do strony głównej</a>
            </Button>
          </div>
        }
      />
    </div>
  );
}

