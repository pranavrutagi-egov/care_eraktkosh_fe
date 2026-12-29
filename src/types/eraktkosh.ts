// Shapes forwarded unchanged from the eRaktKosh portal; see the backend
// design/eraktkosh-openapi.yaml. Codes arrive as strings in some payloads and
// numbers in others, so compare via String().

export interface EraktkoshDistrict {
  districtCode: string;
  districtName: string;
}

export interface EraktkoshState {
  stateCode: string;
  stateName: string;
  districts: EraktkoshDistrict[];
}

export interface EraktkoshBloodGroup {
  bloodGroupName: string;
  bloodGroupCode: string;
}

export interface EraktkoshComponent {
  componentCode: string;
  componentName: string;
  componentShortName?: string;
}

export interface EraktkoshMaster {
  statesWithDistricts: EraktkoshState[];
  bloodGroups: EraktkoshBloodGroup[];
  componentList: EraktkoshComponent[];
}

export interface EraktkoshStockEntry {
  available_WithQty?: string | null;
  not_available_WithQty?: string | null;
}

export interface EraktkoshBloodAvailability {
  hospitalname: string;
  hospitaladd?: string;
  hospitalcontact?: string;
  hospitalCode: string;
  moderateStock?: string;
  hospitalType?: string;
  entrydate?: string;
  offline?: string;
  type?: string;
  components: Record<string, EraktkoshStockEntry>;
}

/** Blood centre directory record; other upstream keys are unused. */
export interface EraktkoshBloodCentre {
  hospitalCode: number;
  name: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  /** 'Blood Bank' | 'BSU' */
  type?: string | null;
  hospitalType?: string | null;
  /** Equals the master districtCode. */
  distId?: number | null;
}

/** Core's paginated list envelope, as the backend returns for limit/offset. */
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
