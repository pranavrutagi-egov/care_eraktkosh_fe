export interface Facility {
  id: string;
  name: string;
  permissions?: string[];
}

export interface CurrentUser {
  id?: string;
  is_superuser?: boolean;
}
