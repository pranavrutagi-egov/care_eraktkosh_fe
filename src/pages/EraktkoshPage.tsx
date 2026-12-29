import { FC, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useRouter, useSearch } from "@tanstack/react-router";
import {
  AlertCircleIcon,
  DropletIcon,
  InfoIcon,
  MapPinIcon,
  SearchIcon,
} from "lucide-react";

import { apis } from "@/apis";
import {
  DEFAULT_COMPONENT_CODE,
  ERAKTKOSH_AVAILABILITY_STALE_TIME_MS,
  ERAKTKOSH_MASTER_STALE_TIME_MS,
  I18N_NAMESPACE,
  PAGE_SIZE,
} from "@/lib/constants";
import { matchFacilityLocation } from "@/lib/facilityLocation";
import { BLOOD_GROUPS, cleanText, normalizeBloodGroup } from "@/lib/bloodStock";
import BloodBankTable from "@/components/BloodBankTable";
import EraktkoshNoAccess from "@/components/EraktkoshNoAccess";
import Page from "@/components/Page";
import Pagination from "@/components/Pagination";
import { TableSkeleton } from "@/components/SkeletonLoading";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { TooltipComponent } from "@/components/ui/tooltip";
import { useDebounce } from "@/hooks/useDebounce";
import type {
  EraktkoshBloodGroup,
  EraktkoshComponent,
  EraktkoshState,
} from "@/types/eraktkosh";
import MultiFilter from "@/components/ui/multi-filter/MultiFilter";
import {
  bloodGroupFilter,
  componentFilter,
  districtFilter,
  ownershipFilter,
  stateFilter,
  typeFilter,
} from "@/components/ui/multi-filter/filterConfigs";
import useEraktkoshPermissions from "@/hooks/useEraktkoshPermissions";

type EraktkoshPageProps = {
  facilityId: string;
};

const EraktkoshPage: FC<EraktkoshPageProps> = ({ facilityId }) => {
  const { t } = useTranslation(I18N_NAMESPACE);
  // Shared strings (try_again, clear_filters) come from core's namespace.
  const { t: tCore } = useTranslation();
  const permissions = useEraktkoshPermissions(facilityId);
  const router = useRouter();
  // Filters live in the URL, so reload and back restore them.
  const qs = useSearch({ strict: false }) as Record<string, unknown>;
  const urlValue = (key: string) =>
    qs[key] == null ? undefined : String(qs[key]);
  const stateCode = urlValue("state_code") ?? "";
  const districtCode = urlValue("district_id") ?? "";
  const componentCode = urlValue("component_id") ?? "";
  const bloodGroup = urlValue("blood_group") ?? "";
  const type = urlValue("type") ?? "";
  const ownership = urlValue("hospital_type") ?? "";
  const inStockOnly = urlValue("in_stock") === "true";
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
  const setPage = (next: number) =>
    updateQuery({ page: next > 1 ? String(next) : undefined });
  const urlSearch = cleanText(urlValue("search"));
  const [search, setSearch] = useState(urlSearch);
  const debouncedSearch = cleanText(useDebounce(search, 300));
  useEffect(() => {
    if (debouncedSearch !== urlSearch)
      updateQuery({ search: debouncedSearch || undefined });
    // Only typing writes the URL; the effect below handles outside changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);
  useEffect(() => {
    // Equal means this page wrote the URL; leave newer typing in the box alone.
    if (urlSearch !== debouncedSearch) setSearch(urlSearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlSearch]);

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
  const asList = <T,>(value: unknown): T[] =>
    Array.isArray(value) ? (value as T[]) : [];
  const states = asList<EraktkoshState>(master?.statesWithDistricts);
  const components = asList<EraktkoshComponent>(master?.componentList);
  const masterGroups = asList<EraktkoshBloodGroup>(master?.bloodGroups)
    .map((g) => normalizeBloodGroup(g.bloodGroupName ?? ""))
    .filter((g): g is (typeof BLOOD_GROUPS)[number] => !!g);
  const bloodGroups = masterGroups.length
    ? [...new Set(masterGroups)]
    : BLOOD_GROUPS;
  // States only: an empty componentList has its own message.
  const isMasterEmpty = !!master && !states.length;
  useEffect(() => {
    if (isMasterEmpty) {
      console.error(
        "eRaktKosh master unexpected:",
        typeof master === "object" ? Object.keys(master ?? {}) : typeof master,
      );
    }
  }, [isMasterEmpty, master]);
  const districts =
    states.find((state) => String(state.stateCode) === stateCode)?.districts ??
    [];

  const facilityLocation = matchFacilityLocation(permissions.facility, states);
  const defaultComponent =
    components.find(
      (c) => String(c.componentCode) === DEFAULT_COMPONENT_CODE,
    ) ?? components[0];
  const defaults: Record<string, string | undefined> = {
    state_code: facilityLocation.stateCode,
    component_id: defaultComponent && String(defaultComponent.componentCode),
  };
  // Only a missing param gets its default; an empty one was cleared.
  const isStateMissing = urlValue("state_code") === undefined;
  const isApplyingDefaults =
    (isStateMissing && !!defaults.state_code) ||
    (urlValue("component_id") === undefined && !!defaults.component_id);
  useEffect(() => {
    if (!isApplyingDefaults) return;
    updateQuery({
      state_code: urlValue("state_code") ?? defaults.state_code,
      // With a state in the URL, no district means all districts.
      district_id:
        districtCode ||
        (isStateMissing ? facilityLocation.districtCode : undefined),
      component_id: urlValue("component_id") ?? defaults.component_id,
      // Not a filter change by the user, so keep the page from the URL.
      page: urlValue("page"),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isApplyingDefaults, defaults.state_code, defaults.component_id]);

  const component = components.find(
    (c) => String(c.componentCode) === componentCode,
  );

  const validDistrict = districts.some(
    (d) => String(d.districtCode) === districtCode,
  );
  const params = {
    state_code: stateCode,
    ...(districtCode && validDistrict ? { district_id: districtCode } : {}),
    component_id: componentCode,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
    ...(urlSearch ? { search: urlSearch } : {}),
    ...(bloodGroup ? { blood_group: bloodGroup } : {}),
    ...(inStockOnly ? { in_stock: true } : {}),
    ...(type ? { type } : {}),
    ...(ownership ? { hospital_type: ownership } : {}),
  };
  // State and component are required; district is optional. A stale
  // district_id (not in the chosen state) is dropped from the request.
  const hasFilters = !!master && !!stateCode && !!component;

  const {
    data,
    isLoading: isBanksLoading,
    isPlaceholderData,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["eraktkosh_blood_availability", facilityId, params],
    queryFn: () => apis.eraktkosh.bloodAvailability(facilityId, params),
    enabled: canView && hasFilters,
    placeholderData: keepPreviousData,
    staleTime: ERAKTKOSH_AVAILABILITY_STALE_TIME_MS,
  });

  const banks = data?.results ?? [];
  const count = data?.count ?? 0;

  const componentName = component?.componentName ?? "";

  if (permissions.isLoading) {
    return (
      <Page title={t("eraktkosh_blood_availability")}>
        <div className="my-4">
          <TableSkeleton count={3} />
        </div>
      </Page>
    );
  }

  if (!canView) {
    return (
      <Page title={t("eraktkosh_blood_availability")}>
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
      [key]: value || (key in defaults ? "" : undefined),
      // Districts belong to a state, so a new state clears the district.
      ...(key === "state_code" ? { district_id: undefined } : {}),
    });
  const filterProps = {
    onFilterChange: (key: string, [value]: string[]) => setFilter(key, value),
    onClearFilter: (key: string) => setFilter(key),
    onClearAll: () =>
      updateQuery({
        state_code: "",
        component_id: "",
        district_id: undefined,
        blood_group: undefined,
        in_stock: undefined,
        type: undefined,
        hospital_type: undefined,
      }),
  };

  const status = (error as { status?: number } | null)?.status;

  const hasNarrowing =
    !!urlSearch || !!bloodGroup || inStockOnly || !!type || !!ownership;
  const clearNarrowing = () => {
    setSearch("");
    updateQuery({
      search: undefined,
      blood_group: undefined,
      in_stock: undefined,
      type: undefined,
      hospital_type: undefined,
    });
  };

  const renderContent = () => {
    if (isMasterError || isMasterEmpty) {
      const masterStatus = (masterError as { status?: number } | null)?.status;
      return (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>
            {masterStatus === 403
              ? t("eraktkosh_no_access")
              : masterStatus === 502
                ? t("eraktkosh_upstream_unavailable")
                : t("eraktkosh_master_failed")}
          </AlertTitle>
          <AlertDescription className="space-y-2">
            {isMasterEmpty && !isMasterError && (
              <p>{t("eraktkosh_master_unexpected")}</p>
            )}
            <Button variant="outline" size="sm" onClick={() => refetchMaster()}>
              {tCore("try_again")}
            </Button>
          </AlertDescription>
        </Alert>
      );
    }
    if (!hasFilters) {
      if ((isMasterLoading && !master) || isApplyingDefaults)
        return <TableSkeleton count={5} />;
      if (stateCode) {
        return (
          <EmptyState
            icon={<DropletIcon className="size-6 text-primary" />}
            title={
              components.length
                ? t("eraktkosh_choose_component")
                : t("eraktkosh_no_components")
            }
            description={
              components.length
                ? t("eraktkosh_choose_component_hint")
                : t("eraktkosh_no_components_hint")
            }
          />
        );
      }
      return (
        <EmptyState
          icon={<MapPinIcon className="size-6 text-primary" />}
          title={t("eraktkosh_select_filters")}
          description={t("eraktkosh_select_filters_hint")}
        />
      );
    }
    if (isError) {
      return (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>
            {status === 502
              ? t("eraktkosh_upstream_unavailable")
              : t("eraktkosh_failed_to_load")}
          </AlertTitle>
          <AlertDescription className="space-y-2">
            {status === 502 && (
              <p>{t("eraktkosh_upstream_unavailable_hint")}</p>
            )}
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              {tCore("try_again")}
            </Button>
          </AlertDescription>
        </Alert>
      );
    }
    if (isBanksLoading) return <TableSkeleton count={5} />;
    if (banks.length === 0) {
      return (
        <EmptyState
          icon={<DropletIcon className="size-6 text-primary" />}
          title={t("eraktkosh_no_blood_banks")}
          description={t("eraktkosh_try_adjusting_filters")}
          action={
            hasNarrowing && (
              <Button variant="outline" onClick={clearNarrowing}>
                {tCore("clear_filters")}
              </Button>
            )
          }
        />
      );
    }
    return (
      <div
        aria-busy={isPlaceholderData}
        inert={isPlaceholderData}
        className="transition-opacity aria-busy:opacity-50 aria-busy:delay-300"
      >
        <BloodBankTable banks={banks} componentName={componentName} />
      </div>
    );
  };

  return (
    <Page
      title={t("eraktkosh_blood_availability")}
      componentRight={
        hasFilters && !isError ? (
          <Badge variant="neutral" className="ml-2 w-max">
            {!data || isPlaceholderData
              ? tCore("loading")
              : t("eraktkosh_results_count", { count })}
          </Badge>
        ) : undefined
      }
    >
      <p className="text-sm text-muted-foreground">
        {t("eraktkosh_blood_availability_description")}
      </p>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-wrap items-start gap-2">
          <InputGroup className="w-full sm:w-64">
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              aria-label={tCore("search_by_name")}
              placeholder={tCore("search_by_name")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </InputGroup>
          <div className="w-full min-w-0 sm:w-auto">
            <MultiFilter
              {...filterProps}
              selectedFilters={{
                ...stateFilter(t("eraktkosh_state"), states, stateCode),
                ...districtFilter(
                  "district_id",
                  t("eraktkosh_district"),
                  districts,
                  validDistrict ? districtCode : "",
                ),
                ...componentFilter(
                  t("eraktkosh_component"),
                  components,
                  component ? componentCode : "",
                ),
                ...bloodGroupFilter(
                  t("eraktkosh_blood_group"),
                  bloodGroups,
                  bloodGroup,
                ),
                ...typeFilter(
                  t("eraktkosh_type"),
                  t("eraktkosh_blood_storage_unit"),
                  type,
                ),
                ...ownershipFilter(t("eraktkosh_ownership"), ownership),
              }}
              disabled={!states.length}
              className="w-full min-w-0 items-start sm:w-auto sm:flex-row sm:flex-wrap sm:items-center"
              triggerButtonClassName="self-start sm:self-center"
              clearAllButtonClassName="self-center"
            />
          </div>
        </div>
        <div className="flex h-12 shrink-0 items-center gap-2 whitespace-nowrap md:h-10">
          <Label htmlFor="eraktkosh-in-stock">{t("eraktkosh_in_stock")}</Label>
          <Switch
            id="eraktkosh-in-stock"
            checked={inStockOnly}
            onCheckedChange={(checked) =>
              setFilter("in_stock", checked ? "true" : undefined)
            }
            disabled={!states.length}
          />
          <TooltipComponent content={t("eraktkosh_in_stock_tooltip")}>
            <button
              type="button"
              aria-label={t("eraktkosh_in_stock_tooltip")}
              className="hidden cursor-help md:block"
            >
              <InfoIcon className="size-4 text-gray-500" />
            </button>
          </TooltipComponent>
        </div>
      </div>

      <div className="my-4">{renderContent()}</div>

      {hasFilters && !isError && count > PAGE_SIZE && (
        <div className="mt-4 flex w-full justify-center">
          <Pagination
            data={{ totalCount: count }}
            cPage={page}
            defaultPerPage={PAGE_SIZE}
            onChange={setPage}
          />
        </div>
      )}
    </Page>
  );
};

export default EraktkoshPage;
