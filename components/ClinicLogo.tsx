import type { LocationInfo } from "@/lib/locations";
import { Building2 } from "lucide-react";
export const bookingPath = (slug: string) =>
  "/it/pazienti/prenota?sede=" + encodeURIComponent(slug);
export function ClinicLogo({ clinic }: { clinic: LocationInfo }) {
  return (
    <span className="clinicMark">
      {clinic.logo ? (
        <img src={clinic.logo} alt={"Logo " + clinic.name} loading="lazy" />
      ) : (
        <Building2 aria-hidden />
      )}
    </span>
  );
}
