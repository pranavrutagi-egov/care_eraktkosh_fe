import { HttpMethod } from "@/apis/types";
import { request } from "@/apis/query";
import type { CurrentUser, Facility } from "@/types/facility";
import type {
  EraktkoshBloodAvailability,
  EraktkoshBloodCentre,
  EraktkoshMaster,
  PaginatedResponse,
} from "@/types/eraktkosh";

// Base path matches the Django plugin name.
export const BASE = "/api/care_eraktkosh";

export const apis = {
  facilities: {
    get: (facilityId: string) =>
      request<Facility>(`/api/v1/facility/${facilityId}/`, HttpMethod.GET),
  },
  users: {
    current: () =>
      request<CurrentUser>("/api/v1/users/getcurrentuser/", HttpMethod.GET),
  },
  eraktkosh: {
    master: (facilityId: string) =>
      request<EraktkoshMaster>(
        `${BASE}/facility/${facilityId}/master/`,
        HttpMethod.GET,
      ),
    bloodAvailability: (
      facilityId: string,
      params: {
        state_code: string;
        district_id?: string;
        component_id: string;
        limit: number;
        offset: number;
        search?: string;
        blood_group?: string;
        in_stock?: boolean;
        type?: string;
        hospital_type?: string;
      },
    ) =>
      request<PaginatedResponse<EraktkoshBloodAvailability>>(
        `${BASE}/facility/${facilityId}/blood-availability/`,
        HttpMethod.GET,
        params,
      ),
    bloodCentres: (
      facilityId: string,
      params: {
        state_code: string;
        district_code?: string;
        limit: number;
        offset: number;
        search?: string;
        type?: string;
        hospital_type?: string;
      },
    ) =>
      request<PaginatedResponse<EraktkoshBloodCentre>>(
        `${BASE}/facility/${facilityId}/blood-centres/`,
        HttpMethod.GET,
        params,
      ),
  },
};
