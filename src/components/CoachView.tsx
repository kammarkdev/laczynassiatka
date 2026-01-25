import { useCoach, useCoachHistory } from "../lib/hooks/useCoach";
import { CoachProfile } from "./CoachProfile";
import { CoachHistoryTimeline } from "./CoachHistoryTimeline";
import { EmptyState } from "./EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { Breadcrumbs } from "./Breadcrumbs";

interface CoachViewProps {
  coachId: string;
}

export function CoachView({ coachId }: CoachViewProps) {
  const { data: coach, isLoading: coachLoading, error: coachError } = useCoach(coachId);
  const { data: history, isLoading: historyLoading } = useCoachHistory(coachId);

  if (coachLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-8 w-64 mb-4" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (coachError || !coach) {
    return (
      <div className="container mx-auto px-4 py-8">
        <EmptyState title="Trener nie został znaleziony" description="Nie znaleziono trenera o podanym ID" />
      </div>
    );
  }

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Strona główna", href: "/" },
          { label: `${coach.name} ${coach.surname}`, href: `/coaches/${coachId}` },
        ]}
      />
      <CoachProfile coach={coach} />
      {!historyLoading && history && <CoachHistoryTimeline history={history} />}
    </>
  );
}
