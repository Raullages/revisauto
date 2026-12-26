export interface Vehicle {
  id: string;
  user_id: string;
  brand: string;
  model: string;
  year: number;
  version: string | null;
  plate: string | null;
  color: string | null;
  fuel: string | null;
  current_km: number;
  average_consumption_km_l: number | null;
  photo_path: string | null;
  photo_url?: string | null;
  purchase_km: number | null;
  chassis: string | null;
  renavam: string | null;
  acquisition_date: string | null;
  notes: string | null;
  created_at: string;
}

export type VehicleFormData = Omit<Vehicle, "id" | "user_id" | "created_at">;
