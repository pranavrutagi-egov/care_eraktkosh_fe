import React from "react";

import type { FilterFieldConfig } from "@/components/ui/filters";

export interface FilterOption {
  value: string;
  label: string;
}

export type FilterValues = string[];

export type FilterMode = "single" | "multi";

export interface FilterConfig {
  key: string;
  label: string;
  options: FilterOption[];
  icon?: React.ReactNode;
  renderSelected?: (selected: FilterValues) => React.ReactNode;
  mode?: FilterMode;
  optionSize?: FilterFieldConfig["optionSize"];
  disableClear?: boolean;
}

export interface FilterState {
  filter: FilterConfig;
  selected: FilterValues;
}
