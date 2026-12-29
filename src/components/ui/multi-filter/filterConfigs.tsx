import type { ReactNode } from "react";
import {
  Building2Icon,
  CircleCheckIcon,
  DropletIcon,
  DropletsIcon,
  LandmarkIcon,
  MapIcon,
  MapPinIcon,
} from "lucide-react";

import { cleanText } from "@/lib/bloodStock";
import {
  BLOOD_BANK_TYPE,
  OWNERSHIPS,
  STORAGE_UNIT_TYPE,
} from "@/lib/constants";
import type {
  EraktkoshComponent,
  EraktkoshDistrict,
  EraktkoshState,
} from "@/types/eraktkosh";

import { GenericSelectedBadge } from "./genericFilter";
import type { FilterOption, FilterState } from "./utils/Utils";

const optionsFilter = (
  key: string,
  label: string,
  icon: ReactNode,
  options: FilterOption[],
  value: string,
): Record<string, FilterState> => ({
  [key]: {
    filter: {
      key,
      label,
      icon,
      options,
      mode: "single",
      renderSelected: ([selected]) => (
        <GenericSelectedBadge
          selectedValue={
            options.find((option) => option.value === selected)?.label ??
            selected
          }
          selectedLength={1}
        />
      ),
    },
    // Without options there is no name to show for the value yet.
    selected: value && options.length ? [value] : [],
  },
});

export const stateFilter = (
  label: string,
  states: EraktkoshState[],
  value: string,
) =>
  optionsFilter(
    "state_code",
    label,
    <MapIcon className="size-4" />,
    states.map((s) => ({
      value: String(s.stateCode),
      label: cleanText(s.stateName),
    })),
    value,
  );

/** Left out until a state with districts is chosen. */
export const districtFilter = (
  key: string,
  label: string,
  districts: EraktkoshDistrict[],
  value: string,
) =>
  districts.length
    ? optionsFilter(
        key,
        label,
        <MapPinIcon className="size-4" />,
        districts.map((d) => ({
          value: String(d.districtCode),
          label: cleanText(d.districtName),
        })),
        value,
      )
    : {};

export const componentFilter = (
  label: string,
  components: EraktkoshComponent[],
  value: string,
) =>
  components.length
    ? optionsFilter(
        "component_id",
        label,
        <DropletsIcon className="size-4" />,
        components.map((c) => ({
          value: String(c.componentCode),
          label: cleanText(c.componentName),
        })),
        value,
      )
    : {};

export const bloodGroupFilter = (
  label: string,
  groups: readonly string[],
  value: string,
) =>
  optionsFilter(
    "blood_group",
    label,
    <DropletIcon className="size-4" />,
    groups.map((group) => ({ value: group, label: group })),
    value,
  );

export const typeFilter = (
  label: string,
  storageUnitLabel: string,
  value: string,
) =>
  optionsFilter(
    "type",
    label,
    <Building2Icon className="size-4" />,
    [
      { value: BLOOD_BANK_TYPE, label: BLOOD_BANK_TYPE },
      { value: STORAGE_UNIT_TYPE, label: storageUnitLabel },
    ],
    value,
  );

export const ownershipFilter = (label: string, value: string) =>
  optionsFilter(
    "hospital_type",
    label,
    <LandmarkIcon className="size-4" />,
    OWNERSHIPS.map((ownership) => ({ value: ownership, label: ownership })),
    value,
  );

export const inStockFilter = (label: string, value: string) =>
  optionsFilter(
    "in_stock",
    label,
    <CircleCheckIcon className="size-4" />,
    [{ value: "true", label: "yes" }],
    value,
  );
