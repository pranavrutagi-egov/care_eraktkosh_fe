import type { EraktkoshState } from "@/types/eraktkosh";
import type { Facility, GeoOrganization } from "@/types/facility";

const normalizeName = (name: string | null | undefined): string =>
  (name ?? "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();

/**
 * The master state and district a facility is in. Names must be equal once
 * case, spacing, punctuation and "&" are normalised; anything else is left
 * unmatched rather than guessed. The free-text address is used only for the
 * state, and only when it names exactly one.
 */
export function matchFacilityLocation(
  facility: Pick<Facility, "geo_organization" | "address"> | undefined,
  states: EraktkoshState[],
): { stateCode?: string; districtCode?: string } {
  // Outermost area first, so a district is only looked up below its state.
  const areas: string[] = [];
  let area: GeoOrganization | null | undefined = facility?.geo_organization;
  while (area?.name) {
    areas.unshift(normalizeName(area.name));
    area = area.parent;
  }

  for (const [index, name] of areas.entries()) {
    const state = states.find(
      (s) => name && normalizeName(s.stateName) === name,
    );
    if (!state) continue;
    const below = areas.slice(index + 1);
    const district = state.districts?.find((d) =>
      below.includes(normalizeName(d.districtName)),
    );
    return {
      stateCode: String(state.stateCode),
      districtCode: district && String(district.districtCode),
    };
  }

  const address = ` ${normalizeName(facility?.address)} `;
  const named = states.filter((s) => {
    const name = normalizeName(s.stateName);
    return name && address.includes(` ${name} `);
  });
  return named.length === 1 ? { stateCode: String(named[0].stateCode) } : {};
}
