export interface GeoOrganization {
  name?: string;
  /** Empty at the root. */
  parent?: GeoOrganization | null;
}

export interface Facility {
  id: string;
  name: string;
  address?: string | null;
  geo_organization?: GeoOrganization | null;
  permissions?: string[];
}

export interface CurrentUser {
  id?: string;
  is_superuser?: boolean;
}
