import { AppProviders } from "../AppProviders";
import { HomePage } from "../HomePage";

export function HomePageWrapper() {
  return (
    <AppProviders>
      <HomePage />
    </AppProviders>
  );
}
