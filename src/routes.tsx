import { lazy, useEffect } from "react";
import { useRouter } from "@tanstack/react-router";

const EraktkoshPage = lazy(() => import("./pages/EraktkoshPage"));
const BloodCentreDirectoryPage = lazy(
  () => import("./pages/BloodCentreDirectoryPage"),
);

/** /eraktkosh has no page of its own. */
const RedirectToAvailability = ({ facilityId }: { facilityId: string }) => {
  const router = useRouter();
  useEffect(() => {
    router.navigate({
      href: `/facility/${facilityId}/eraktkosh/availability${router.state.location.searchStr}`,
      replace: true,
    });
  }, [router, facilityId]);
  return null;
};

type Params = { facilityId: string };

const routes = {
  "/facility/:facilityId/eraktkosh": ({ facilityId }: Params) => (
    <RedirectToAvailability facilityId={facilityId} />
  ),
  "/facility/:facilityId/eraktkosh/availability": ({ facilityId }: Params) => (
    <EraktkoshPage facilityId={facilityId} />
  ),
  "/facility/:facilityId/eraktkosh/directory": ({ facilityId }: Params) => (
    <BloodCentreDirectoryPage facilityId={facilityId} />
  ),
};

export default routes;
