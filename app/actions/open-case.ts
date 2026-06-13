"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { OpenCaseResult } from "@/lib/types/database";

export async function openCase(caseId: string): Promise<OpenCaseResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  const { data, error } = await supabase.rpc("open_case", {
    p_user_id: user.id,
    p_case_id: caseId,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/profile");
  revalidatePath(`/cases/${caseId}`);

  return data as OpenCaseResult;
}
