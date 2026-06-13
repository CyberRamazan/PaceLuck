"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ClaimItemResult } from "@/lib/types/database";

export async function claimInventoryItem(
  inventoryId: string,
): Promise<ClaimItemResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  const { data, error } = await supabase.rpc("claim_inventory_item", {
    p_user_id: user.id,
    p_inventory_id: inventoryId,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/profile");

  return data as ClaimItemResult;
}
