import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/types/supabase";
import { billingService } from "@/features/billing/services/billing.service";
import type { VehicleFormData } from "../model/schemas";

type VehicleRow = Database["public"]["Tables"]["vehicles"]["Row"];
type VehicleWithPhoto = VehicleRow & { photo_url: string | null };
type VehicleListRow = VehicleRow & { photo_url?: string | null };

const PHOTO_BUCKET = "attachments";
const PHOTO_SIGNED_URL_TTL_SECONDS = 60 * 60;

async function getCurrentUserId() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Não autenticado");
  return user.id;
}

function buildPhotoPath(userId: string, vehicleId: string, file: File) {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_") || "vehicle-photo";
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}-${safeName}`;
  return `${userId}/vehicles/${vehicleId}/${uniqueName}`;
}

async function uploadPhoto(userId: string, vehicleId: string, file: File) {
  const supabase = createClient();
  const path = buildPhotoPath(userId, vehicleId, file);
  const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, file, {
    cacheControl: "3600",
    contentType: file.type,
    upsert: false,
  });

  if (error) throw error;
  return path;
}

async function removePhoto(path: string | null) {
  if (!path) return;
  const supabase = createClient();
  await supabase.storage.from(PHOTO_BUCKET).remove([path]);
}

async function withPhotoUrl(vehicle: VehicleRow): Promise<VehicleWithPhoto> {
  if (!vehicle.photo_path) return { ...vehicle, photo_url: null };

  const supabase = createClient();
  const { data, error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .createSignedUrl(vehicle.photo_path, PHOTO_SIGNED_URL_TTL_SECONDS);

  return { ...vehicle, photo_url: error ? null : data.signedUrl };
}

export const vehicleService = {
  async list(includePhotos = false): Promise<VehicleListRow[]> {
    const supabase = createClient();
    const userId = await getCurrentUserId();

    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    if (!includePhotos) return data;
    return Promise.all(data.map(withPhotoUrl));
  },

  async getById(id: string): Promise<VehicleWithPhoto> {
    const supabase = createClient();
    const userId = await getCurrentUserId();

    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .eq("id", id)
      .eq("user_id", userId)
      .single();

    if (error) throw error;
    return withPhotoUrl(data);
  },

  async create(data: VehicleFormData, photo?: File | null): Promise<VehicleWithPhoto> {
    const supabase = createClient();
    const userId = await getCurrentUserId();

    await billingService.assertCanCreateVehicle();

    const payload: Record<string, unknown> = Object.fromEntries(
      Object.entries(data).filter(([, v]) => v !== ""),
    );

    const { data: vehicle, error } = await supabase
      .from("vehicles")
      .insert({ ...payload, user_id: userId } as never)
      .select()
      .single();

    if (error) throw error;

    if (!photo) return withPhotoUrl(vehicle);

    let photoPath: string | null = null;
    try {
      photoPath = await uploadPhoto(userId, vehicle.id, photo);
      const { data: updatedVehicle, error: photoUpdateError } = await supabase
        .from("vehicles")
        .update({ photo_path: photoPath })
        .eq("id", vehicle.id)
        .eq("user_id", userId)
        .select()
        .single();

      if (photoUpdateError) throw photoUpdateError;
      return withPhotoUrl(updatedVehicle);
    } catch (photoError) {
      if (photoPath) await removePhoto(photoPath).catch(() => undefined);
      await supabase.from("vehicles").delete().eq("id", vehicle.id).eq("user_id", userId);
      throw photoError;
    }
  },

  async update(
    id: string,
    data: Partial<VehicleFormData>,
    photo?: File | null,
    removeExistingPhoto = false,
  ): Promise<VehicleWithPhoto> {
    const supabase = createClient();
    const userId = await getCurrentUserId();
    const existingVehicle = await this.getById(id);

    const payload: Record<string, unknown> = Object.fromEntries(
      Object.entries(data).filter(([, v]) => v !== ""),
    );

    let newPhotoPath: string | null = null;
    if (photo) {
      newPhotoPath = await uploadPhoto(userId, id, photo);
      payload.photo_path = newPhotoPath;
    } else if (removeExistingPhoto) {
      payload.photo_path = null;
    }

    const { data: vehicle, error } = await supabase
      .from("vehicles")
      .update(payload as never)
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) {
      if (newPhotoPath) await removePhoto(newPhotoPath).catch(() => undefined);
      throw error;
    }

    if ((photo || removeExistingPhoto) && existingVehicle.photo_path) {
      await removePhoto(existingVehicle.photo_path).catch(() => undefined);
    }
    return withPhotoUrl(vehicle);
  },

  async remove(id: string): Promise<void> {
    const supabase = createClient();
    const userId = await getCurrentUserId();

    const { data: vehicle } = await supabase
      .from("vehicles")
      .select("photo_path")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();

    const { error } = await supabase
      .from("vehicles")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw error;
    if (vehicle?.photo_path) await removePhoto(vehicle.photo_path).catch(() => undefined);
  },
};
