import { DropletIcon } from "lucide-react";

import en from "../public/locale/en.json";
import routes from "./routes";

// Core prefixes only a top-level navItem url with /facility/{id}/; children
// urls are used as given (care_quick_assign does the same), so build them
// from the current facility URL.
const facilityPath = (path: string) => {
  const match = window.location.pathname.match(
    /^(.*\/facility\/[0-9a-fA-F-]{36})/,
  );
  return `${match ? match[1] : ""}/${path}`;
};

const manifest = {
  plugin: "care_eraktkosh",
  i18n: { en },
  routes,
  components: {},
  encounterTabs: {},
  navItems: [
    {
      id: "facility.eraktkosh",
      name: "eRaktKosh",
      url: "eraktkosh",
      icon: <DropletIcon />,
      children: [
        {
          id: "facility.eraktkosh.availability",
          name: "Blood Availability",
          get url() {
            return facilityPath("eraktkosh/availability");
          },
        },
        {
          id: "facility.eraktkosh.directory",
          name: "Blood Centre Directory",
          get url() {
            return facilityPath("eraktkosh/directory");
          },
        },
      ],
    },
  ],
  adminNavItems: [],
  extends: [],
};

export default manifest;
