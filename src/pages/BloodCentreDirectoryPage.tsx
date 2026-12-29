import { FC, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useRouter, useSearch } from "@tanstack/react-router";
import {
  AlertCircleIcon,
  DropletIcon,
  MapPinIcon,
  XCircleIcon,
} from "lucide-react";

import { apis } from "@/apis";
import {
  ERAKTKOSH_AVAILABILITY_STALE_TIME_MS,
  ERAKTKOSH_MASTER_STALE_TIME_MS,
  I18N_NAMESPACE,
  PAGE_SIZE,
} from "@/lib/constants";
import { cleanText } from "@/lib/bloodStock";
import { matchFacilityLocation } from "@/lib/facilityLocation";
import BloodCentreTable from "@/components/BloodCentreTable";
import EraktkoshNoAccess from "@/components/EraktkoshNoAccess";
import Page from "@/components/Page";
import Pagination from "@/components/Pagination";
import { TableSkeleton } from "@/components/SkeletonLoading";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import MultiFilter from "@/components/ui/multi-filter/MultiFilter";
import {
  districtFilter,
  stateFilter,
} from "@/components/ui/multi-filter/filterConfigs";
import useEraktkoshPermissions from "@/hooks/useEraktkoshPermissions";
import type { EraktkoshState } from "@/types/eraktkosh";

const BloodCentreDirectoryPage: FC<{ facilityId: string }> = ({
  facilityId,
}) => {
  const { t } = useTranslation(I18N_NAMESPACE);
  const { t: tCore } = useTranslation();
  const permissions = useEraktkoshPermissions(facilityId);
  const router = useRouter();
  // Filters live in the URL, so reload and back restore them.
  const qs = useSearch({ strict: false }) as Record<string, unknown>;
  const urlValue = (key: string) =>
    qs[key] == null ? undefined : String(qs[key]);
  const stateCode = urlValue("state_code") ?? "";
  const districtCode = urlValue("district_code") ?? "";
  const page = Math.max(1, Number(urlValue("page")) || 1);
  // Any change other than the page itself goes back to page 1. An empty value
  // stays in the URL: it marks a required filter the user cleared.
  const updateQuery = (patch: Record<string, string | undefined>) => {
    const params = new URLSearchParams(router.state.location.searchStr);
    Object.entries({ page: undefined, ...patch }).forEach(([key, value]) =>
      value === undefined ? params.delete(key) : params.set(key, value),
    );
    const query = params.toString();
    router.navigate({
      href: `${router.state.location.pathname}${query ? `?${query}` : ""}`,
      replace: true,
    });
  };

  const canView = permissions.canView;

  const {
    data: master,
    isLoading: isMasterLoading,
    isError: isMasterError,
    error: masterError,
    refetch: refetchMaster,
  } = useQuery({
    queryKey: ["eraktkosh_master", facilityId],
    queryFn: () => apis.eraktkosh.master(facilityId),
    enabled: canView,
    staleTime: ERAKTKOSH_MASTER_STALE_TIME_MS,
  });

  // Guard the shape: the backend forwards upstream JSON unchanged.
  const states: EraktkoshState[] = Array.isArray(master?.statesWithDistricts)
    ? master.statesWithDistricts
    : [];
  const districts =
    states.find((s) => String(s.stateCode) === stateCode)?.districts ?? [];
  const districtNames = new Map(
    districts.map((d) => [String(d.districtCode), cleanText(d.districtName)]),
  );
  const validDistrict = districtNames.has(districtCode);
  const hasFilters = !!master && !!stateCode;

  const facilityLocation = matchFacilityLocation(permissions.facility, states);
  // Only a missing param gets its default; an empty one was cleared.
  const isApplyingDefaults =
    urlValue("state_code") === undefined && !!facilityLocation.stateCode;
  useEffect(() => {
    if (!isApplyingDefaults) return;
    updateQuery({
      state_code: facilityLocation.stateCode,
      district_code: districtCode || facilityLocation.districtCode,
      // Not a filter change by the user, so keep the page from the URL.
      page: urlValue("page"),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isApplyingDefaults, facilityLocation.stateCode]);

  const params = {
    state_code: stateCode,
    // Omitted = all districts (backend default).
    ...(validDistrict ? { district_code: districtCode } : {}),
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  };
  const {
    data,
    isLoading: isCentresLoading,
    isPlaceholderData,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["eraktkosh_blood_centres", facilityId, params],
    queryFn: () => apis.eraktkosh.bloodCentres(facilityId, params),
    enabled: canView && hasFilters,
    placeholderData: keepPreviousData,
    staleTime: ERAKTKOSH_AVAILABILITY_STALE_TIME_MS,
  });
  const centres = data?.results ?? [];
  const count = data?.count ?? 0;

  const title = t("eraktkosh_blood_centre_directory");

  if (permissions.isLoading) {
    return (
      <Page title={title}>
        <div className="my-4">
          <TableSkeleton count={3} />
        </div>
      </Page>
    );
  }

  if (!canView) {
    return (
      <Page title={title}>
        <div className="my-4">
          {permissions.isError ? (
            <EmptyState
              icon={<AlertCircleIcon className="size-6 text-primary" />}
              title={t("eraktkosh_permissions_failed")}
            />
          ) : (
            <EraktkoshNoAccess />
          )}
        </div>
      </Page>
    );
  }

  const setFilter = (key: string, value?: string) =>
    updateQuery({
      // Districts belong to a state, so a new state clears the district.
      district_code: undefined,
      [key]: value || (key === "state_code" ? "" : undefined),
    });
  const filterProps = {
    onFilterChange: (key: string, [value]: string[]) => setFilter(key, value),
    onClearFilter: (key: string) => setFilter(key),
    onClearAll: () => setFilter("state_code"),
  };
  const stateFilters = stateFilter(t("eraktkosh_state"), states, stateCode);

  const statusOf = (e: unknown) => (e as { status?: number } | null)?.status;

  const errorAlert = (
    titleText: string,
    hint: string | undefined,
    retry: () => unknown,
  ) => (
    <Alert variant="destructive">
      <XCircleIcon />
      <AlertTitle>{titleText}</AlertTitle>
      <AlertDescription>
        {hint && <p>{hint}</p>}
        <Button
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={() => retry()}
        >
          {tCore("try_again")}
        </Button>
      </AlertDescription>
    </Alert>
  );

  const renderContent = () => {
    if (isMasterError) {
      const s = statusOf(masterError);
      return errorAlert(
        s === 403
          ? t("eraktkosh_no_access")
          : s === 502
            ? t("eraktkosh_upstream_unavailable")
            : t("eraktkosh_master_failed"),
        undefined,
        refetchMaster,
      );
    }
    if (!hasFilters) {
      if ((isMasterLoading && !master) || isApplyingDefaults)
        return <TableSkeleton count={5} />;
      return (
        <EmptyState
          icon={<MapPinIcon className="size-6 text-primary" />}
          title={t("eraktkosh_select_filters")}
          description={t("eraktkosh_select_state_hint")}
          action={
            <MultiFilter
              {...filterProps}
              selectedFilters={stateFilters}
              placeholder={t("eraktkosh_select_state")}
            />
          }
        />
      );
    }
    if (isError) {
      const bad = statusOf(error) === 502;
      return errorAlert(
        bad
          ? t("eraktkosh_upstream_unavailable")
          : t("eraktkosh_centres_failed_to_load"),
        bad ? t("eraktkosh_upstream_unavailable_hint") : undefined,
        refetch,
      );
    }
    if (isCentresLoading) return <TableSkeleton count={5} />;
    if (centres.length === 0) {
      return (
        <EmptyState
          icon={<DropletIcon className="size-6 text-primary" />}
          title={t("eraktkosh_no_blood_centres")}
          description={t("eraktkosh_try_adjusting_filters")}
        />
      );
    }
    return (
      <div
        aria-busy={isPlaceholderData}
        inert={isPlaceholderData}
        className="transition-opacity aria-busy:opacity-50 aria-busy:delay-300"
      >
        <BloodCentreTable centres={centres} districtNames={districtNames} />
      </div>
    );
  };

  return (
    <Page
      title={title}
      componentRight={
        hasFilters && !isError && data ? (
          <Badge variant="neutral" className="ml-2 w-max">
            {t("eraktkosh_centres_count", { count })}
          </Badge>
        ) : undefined
      }
    >
      <p className="text-sm text-muted-foreground">
        {t("eraktkosh_blood_centre_directory_description")}
      </p>

      <div className="mt-4">
        <MultiFilter
          {...filterProps}
          selectedFilters={{
            ...stateFilters,
            ...districtFilter(
              "district_code",
              t("eraktkosh_district"),
              districts,
              validDistrict ? districtCode : "",
            ),
          }}
          disabled={!states.length}
        />
      </div>

      <div className="my-4">{renderContent()}</div>

      {hasFilters && !isError && count > PAGE_SIZE && (
        <Pagination
          data={{ totalCount: count }}
          cPage={page}
          defaultPerPage={PAGE_SIZE}
          onChange={(next) =>
            updateQuery({ page: next > 1 ? String(next) : undefined })
          }
        />
      )}
    </Page>
  );
};

export default BloodCentreDirectoryPage;
