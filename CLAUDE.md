# care_eraktkosh_fe

CARE frontend plugin. Keep this file under 60 lines.

## Identity
**These four do not all agree.** Only `PLUGIN_SLUG` is load-bearing — the host keys this
plugin's runtime config by it, and a registered name that does not match makes every config key
fall back to its default with no error and no warning.

- `PLUGIN_SLUG`: `care_eraktkosh_fe` — in `src/lib/constants.ts` (note: not `src/constants.ts`)
- vite `federation({ name })`: `care_eraktkosh` — controls shared-dep scope and the CSS global only
- manifest `plugin:`: `care_eraktkosh` — cosmetic
- `package.json` name: `care_eraktkosh_fe` — no runtime effect

Read the slug from `src/lib/constants.ts`. Do not infer it from the vite config or the manifest;
both say `care_eraktkosh` and both are wrong for that purpose.

## Entry points
`src/manifest.tsx` exposes:
- `navItems`: eRaktKosh (`facility.eraktkosh`, droplet icon, url `eraktkosh`) with children
  Blood Availability (`…availability`) and Blood Centre Directory (`…directory`). Core renders nav
  names as given, so they are plain English; it also uses child urls as given, so they are getters.
- `routes` from `src/routes.tsx`, under `/facility/:facilityId/eraktkosh`:
  - `/` redirects to `/availability`, keeping the query string
  - `/availability` → `EraktkoshPage`; `/directory` → `BloodCentreDirectoryPage`
  - filters, name search and page live in the URL on both pages
- `i18n`: `public/locale/en.json`, keys prefixed `eraktkosh_`

## Integrates with
- Backend plugin: `care_eraktkosh` (`/api/care_eraktkosh/facility/{facilityId}/…`: `master/`,
  `blood-availability/`, `blood-centres/`), a read-only proxy over the national eRaktKosh portal.
  Nothing here writes.
- Permissions on `facility.permissions`: `can_view_eraktkosh_integration` (enough for the page),
  `can_use_…`, `can_manage_…` (`useEraktkoshPermissions`); superusers pass.
- Stock arrives as strings (`"A+Ve : 3, …"`) with odd spellings and negative counts. All parsing
  is in `src/lib/bloodStock.ts`; only groups above 0 get a pill, and an unreadable count an amber
  "?". `offline` is used as the public portal does: backend sort key (live first, then newest
  `entryDate`) applied before caching; "0" shows "Live". It never hides banks. `moderateStock` is
  still unused.
- Shared singletons in `vite.config.ts`: react, react-dom, react-i18next,
  @tanstack/react-query, @tanstack/react-router, sonner
- `src/components/ui` is copied from care_fe; keep it identical (care_dvdms_fe has older copies of some).
- `use-sync-external-store` is aliased to `src/lib/shims/` so @base-ui uses the shared React.

## Deliberate deviations
- Blood-availability order and "Live" pill follow the public eRaktKosh portal (sorted in backend).
- `src/index.css` is scoped to `.care-eraktkosh-container` (set by `Page`). Popups and drawers render
  outside it and are styled by core's stylesheet, which has the same `ui` classes. Radii and the
  default border use core's variables so both match; care_dvdms_fe hardcodes them.
- `ui/multi-filter/` is core's, cut down to single-select option lists: `MultiFilter.tsx` and
  `utils/Utils.tsx` drop the date, user and other domain pickers, operators, colour marks and
  compact mode; `filterConfigs.tsx` is ours. No `useMultiFilterState`: it keeps the first options
  and values it sees, but ours load late and depend on the state, so pages derive them from the URL.
- State and component filters are required but clearable: a cleared one stays in the URL as an empty
  param (`state_code=`), and defaults fill only when the param is absent. "In stock" is on by
  default: only `in_stock=false` turns it off. District is filled from the facility's areas or name,
  only when unambiguous (`src/lib/facilityLocation.ts`; check with Node 24:
  `node scripts/check-facility-location.mjs`).
