import { useState } from "react";
import { useCreateSubmission } from "../lib/hooks/useSubmissions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

export function SubmissionForm() {
  const [jsonInput, setJsonInput] = useState("");
  const [jsonError, setJsonError] = useState<string | null>(null);
  const createMutation = useCreateSubmission();

  const formatJSON = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonInput(JSON.stringify(parsed, null, 2));
      setJsonError(null);
    } catch {
      setJsonError("Nieprawidłowy format JSON");
    }
  };

  const validateJSON = (value: string): boolean => {
    try {
      const parsed = JSON.parse(value);
      // Basic validation - check if it has required structure
      if (!parsed.club || !parsed.season || !parsed.players) {
        setJsonError("Brakuje wymaganych pól: club, season, players");
        return false;
      }
      setJsonError(null);
      return true;
    } catch {
      setJsonError("Nieprawidłowy format JSON");
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateJSON(jsonInput)) {
      return;
    }

    try {
      const parsed = JSON.parse(jsonInput);
      await createMutation.mutateAsync({
        submission_data: parsed,
      });
      toast.success("Zgłoszenie zostało wysłane");
      window.location.href = "/my-submissions";
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (errorMessage.includes("429")) {
        toast.error("Przekroczono limit zgłoszeń (10 dziennie)");
      } else {
        toast.error("Wystąpił błąd podczas wysyłania zgłoszenia");
      }
    }
  };

  const exampleJSON = {
    club: {
      name: "Przykładowy Klub",
      country_code: "PL",
    },
    season: "2024/2025",
    league: "PlusLiga",
    players: [
      {
        name: "Jan",
        surname: "Kowalski",
        position: "outside_hitter",
        jersey_number: 1,
      },
    ],
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Zgłoś skład</h1>
      <p className="text-muted-foreground mb-6">
        Wypełnij formularz JSON z danymi składu. Limit: 10 zgłoszeń dziennie.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <Label htmlFor="json">Dane JSON</Label>
            <Button type="button" variant="outline" size="sm" onClick={formatJSON}>
              Formatuj JSON
            </Button>
          </div>
          <Textarea
            id="json"
            value={jsonInput}
            onChange={(e) => {
              setJsonInput(e.target.value);
              if (jsonError) {
                validateJSON(e.target.value);
              }
            }}
            onBlur={() => validateJSON(jsonInput)}
            className="font-mono min-h-[400px]"
            placeholder={JSON.stringify(exampleJSON, null, 2)}
            aria-invalid={jsonError ? "true" : "false"}
          />
          {jsonError && <p className="text-sm text-destructive mt-1">{jsonError}</p>}
        </div>

        <Button type="submit" disabled={createMutation.isPending || !!jsonError}>
          {createMutation.isPending ? "Wysyłanie..." : "Wyślij zgłoszenie"}
        </Button>
      </form>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Przykład formatu JSON</CardTitle>
          <CardDescription>Użyj tego formatu jako wzoru dla swoich danych</CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="bg-muted p-4 rounded-md overflow-x-auto">
            <code>{JSON.stringify(exampleJSON, null, 2)}</code>
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
