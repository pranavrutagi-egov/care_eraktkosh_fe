export const I18N_NAMESPACE = "care_eraktkosh";
export const PLUGIN_SLUG = "care_eraktkosh_fe";

/** Server-side page size (limit); the backend defaults to 15 and caps at 100. */
export const PAGE_SIZE = 15;

/**
 * The master data is cached for 24 h by the backend, availability for 30 min;
 * the UI refreshes availability more often (5 min) as it is cheap to serve.
 */
export const ERAKTKOSH_MASTER_STALE_TIME_MS = 12 * 60 * 60 * 1_000;
export const ERAKTKOSH_AVAILABILITY_STALE_TIME_MS = 5 * 60 * 1_000;

/** A bank whose last stock update is older than this is flagged as stale. */
export const STALE_ENTRY_DAYS = 7;

/** Whole Blood, the component preselected when the master lists it. */
export const DEFAULT_COMPONENT_CODE = "11";

/** The portal's exact `type` values. */
export const BLOOD_BANK_TYPE = "Blood Bank";
export const STORAGE_UNIT_TYPE = "BSU";

/** The portal's exact `hospitalType` values. */
export const OWNERSHIPS = ["Govt.", "Private", "Charitable/Vol", "Red Cross"];
