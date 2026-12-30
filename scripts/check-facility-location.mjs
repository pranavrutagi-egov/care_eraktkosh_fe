// Self-check for src/lib/facilityLocation.ts. Run with Node 24, which reads
// TypeScript: node scripts/check-facility-location.mjs
import assert from "node:assert/strict";

import { matchFacilityLocation } from "../src/lib/facilityLocation.ts";

const states = Object.entries({
  Kerala: ["Ernakulam", "Kollam"],
  "Uttar Pradesh": ["Bara Banki", "Agra"],
  Chhattisgarh: ["Korba", "Koriya"],
  Karnataka: ["Bangalore Rural", "Bangalore Urban", "Davanagere"],
  Maharashtra: ["Raigarh", "Mumbai", "Mumbai Suburban"],
  Delhi: ["Central", "North East", "New Delhi", "Shahdara"],
  Gujarat: ["Anand", "Surat"],
}).map(([stateName, names]) => ({
  stateName,
  stateCode: stateName,
  districts: names.map((n) => ({ districtName: n, districtCode: n })),
}));

const check = (state, area, name, expected, address) => {
  const parent = { name: state };
  const geo_organization = area ? { name: area, parent } : parent;
  assert.deepEqual(
    matchFacilityLocation({ name, geo_organization, address }, states),
    { stateCode: state, districtCode: expected },
    `${state} / ${area} / ${name}`,
  );
};

// From the facility's area.
check("Kerala", "ERNAKULAM ", "Kollam Clinic", "Ernakulam");
check("Uttar Pradesh", "Barabanki", "PHC", "Bara Banki");
check("Karnataka", "Davangere", "PHC", "Davanagere");
check("Chhattisgarh", "Korea", "PHC", undefined);
check("Karnataka", "Bangalore", "PHC", undefined);
check("Maharashtra", "Raigad", "PHC", undefined);
// From its name.
check("Kerala", null, "Ernakulam District Hospital", "Ernakulam");
check("Kerala", null, "Ernakulam and Kollam Trust", undefined);
check("Kerala", null, "Ernakulams Clinic", undefined);
check("Karnataka", null, "Bangalore Rural Hospital", "Bangalore Rural");
check("Karnataka", null, "Bangalore Hospital", undefined);
check("Maharashtra", null, "Mumbai Suburban Hospital", undefined);
check("Delhi", null, "New Delhi Central Hospital", undefined);
check("Delhi", null, "North East Clinic", undefined);
check("Delhi", null, "Shahdara Clinic", "Shahdara");
check("Gujarat", null, "Anand Hospital", undefined);
// Never from the address.
check("Kerala", null, "PHC", undefined, "MG Road, Ernakulam");

console.log("facilityLocation: ok");
