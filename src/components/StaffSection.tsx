import type { ClubRosterCoachDto } from "../../types.ts";
import { StaffCard } from "./StaffCard";

interface StaffSectionProps {
  staff: ClubRosterCoachDto[];
}

export function StaffSection({ staff }: StaffSectionProps) {
  if (staff.length === 0) return null;

  return (
    <section className="container mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold mb-4">Staff / Trenerzy</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {staff.map((coach) => (
          <StaffCard key={coach.coach_id} coach={coach} />
        ))}
      </div>
    </section>
  );
}

