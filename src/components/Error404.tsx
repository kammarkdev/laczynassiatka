import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "./EmptyState";

export function Error404() {
  return (
    <div className="container mx-auto px-4 py-16">
      <EmptyState
        icon={<FileQuestion className="h-16 w-16" />}
        title="Strona nie została znaleziona"
        description="Strona, której szukasz, nie istnieje."
        action={
          <Button asChild>
            <a href="/">Wróć do strony głównej</a>
          </Button>
        }
      />
    </div>
  );
}

