"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { SellItemResult } from "@/lib/types/database";

export async function sellInventoryItem(
  inventoryId: string,
): Promise<SellItemResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  const { data, error } = await supabase.rpc("sell_inventory_item", {
    p_user_id: user.id,
    p_inventory_id: inventoryId,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/profile");

  return data as SellItemResult;
}
