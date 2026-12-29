import { useQuery } from "@tanstack/react-query";

import { apis } from "@/apis";

// Slugs registered by care_eraktkosh's CareEraktkoshPermissions.
const CAN_VIEW = "can_view_eraktkosh_integration";
const CAN_USE = "can_use_eraktkosh_integration";
const CAN_MANAGE = "can_manage_eraktkosh_integration";

/**
 * The current user's eRaktKosh permissions in a facility, matching the
 * backend's facility-organization check (superusers always pass). All flags
 * stay false until resolved. A false flag is a confirmed denial only when
 * `isError` is also false; `isError` means a lookup failed, so they are unknown.
 *
 * `canView` is enough to read blood availability.
 */
export default function useEraktkoshPermissions(facilityId: string) {
  const user = useQuery({
    queryKey: ["eraktkosh_current_user"],
    queryFn: () => apis.users.current(),
  });
  const facility = useQuery({
    queryKey: ["eraktkosh_facility", facilityId],
    queryFn: () => apis.facilities.get(facilityId),
  });

  const has = (permission: string) =>
    !!user.data?.is_superuser ||
    !!facility.data?.permissions?.includes(permission);

  const canView = has(CAN_VIEW);
  const canUse = has(CAN_USE);
  const canManage = has(CAN_MANAGE);

  // A failed background refetch that kept earlier data is not a failed lookup.
  const isLookupFailed =
    (user.isError && !user.data) || (facility.isError && !facility.data);

  return {
    facility: facility.data,
    canView,
    canUse,
    canManage,
    isLoading: user.isLoading || facility.isLoading,
    isError: !canView && isLookupFailed,
  };
}
