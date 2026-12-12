import { clinics, clinicPoints, clinicMapsUrl } from "@/content/clinics";
const points = clinicPoints();
export const locations = clinics
  .map((c) => {
    const point = points.find((p) => p.id === c.id)!;
    return {
      name: c.name,
      central: !c.email?.trim(),
      city: c.city,
      address: c.address,
      phone: c.phone,
      tel: c.tel,
      slug: c.bookingSlug,
      maps: clinicMapsUrl(c),
      logo: c.logo,
      lat: point.lat,
      lng: point.lng,
    };
  })
  .sort((a, b) => a.city.localeCompare(b.city, "it"));
export type LocationInfo = (typeof locations)[number];
