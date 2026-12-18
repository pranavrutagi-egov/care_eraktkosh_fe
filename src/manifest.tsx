import en from "../public/locale/en.json";

const manifest = {
  plugin: "care_eraktkosh",

  // i18n translations merged into care_fe's i18n at runtime
  i18n: { en },

  // URL routes handled by this plugin (raviger syntax). Keep in sync with routes.tsx.
  routes: {},

  // Components care_fe can inject into its own UI (careApp.components?.Name)
  components: {},

  // Encounter detail page tabs
  encounterTabs: {},

  // Links shown in the main sidebar
  navItems: [],

  // Links shown in the admin sidebar
  adminNavItems: [],

  extends: [],
};

export default manifest;
