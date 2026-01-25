import { AppProviders } from "../AppProviders";
import { CoachView } from "../CoachView";

interface CoachViewWrapperProps {
  coachId: string;
}

export function CoachViewWrapper({ coachId }: CoachViewWrapperProps) {
  return (
    <AppProviders>
      <CoachView coachId={coachId} />
    </AppProviders>
  );
}
