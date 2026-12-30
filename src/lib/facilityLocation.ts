import type { EraktkoshState } from "@/types/eraktkosh";
import type { Facility, GeoOrganization } from "@/types/facility";

const normalizeName = (name: string | null | undefined): string =>
  (name ?? "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();

/** Equal without spaces ("Bara Banki"), or one letter apart in longer names. */
const isCloseSpelling = (a: string, b: string): boolean => {
  const [x, y] = [a.replace(/ /g, ""), b.replace(/ /g, "")];
  if (x === y) return true;
  if (Math.min(x.length, y.length) < 6) return false;
  let i = 0;
  while (x[i] === y[i]) i++;
  return (
    x.slice(i + 1) === y.slice(i + 1) ||
    x.slice(i) === y.slice(i + 1) ||
    x.slice(i + 1) === y.slice(i)
  );
};

/** Districts whose name says nothing about place inside a facility's name:
 * directions (Delhi), and names of people that hospitals carry too. */
const AMBIGUOUS_IN_FACILITY_NAME =
  /^((north|south|east|west|central)( (east|west))?|anand|krishna|ntr|sagar|sri sathya sai)$/;

/**
 * The master state and district a facility is in. The state's name must be
 * equal once case, spacing, punctuation and "&" are normalised; the district's
 * may also be a close spelling. Without a district in the facility's areas, one
 * named in full in the facility's own name is used. Anything unclear is left
 * unmatched, as a wrong district hides the right blood banks. The free-text
 * address is used only for the state, and only when it names exactly one.
 */
export function matchFacilityLocation(
  facility: Pick<Facility, "name" | "geo_organization" | "address"> | undefined,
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
    const districts = state.districts ?? [];
    const only = (matches: typeof districts) =>
      matches.length === 1 ? matches[0] : undefined;
    const district =
      districts.find((d) => below.includes(normalizeName(d.districtName))) ??
      only(
        districts.filter((d) =>
          below.some((a) => isCloseSpelling(a, normalizeName(d.districtName))),
        ),
      ) ??
      only(
        districts.filter((d) => {
          const district = normalizeName(d.districtName);
          return (
            district &&
            // "Puducherry" or "New Delhi" may just as well mean the state.
            district.replace(/^new /, "") !== name &&
            !AMBIGUOUS_IN_FACILITY_NAME.test(district) &&
            ` ${normalizeName(facility?.name)} `.includes(` ${district} `)
          );
        }),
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
