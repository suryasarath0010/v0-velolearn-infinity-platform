import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { VeloLearnPlanId } from "@/lib/entitlements/catalog";

/**
 * Store only usage counts and the applied plan. Never persist document text,
 * generated notes, prompts, filenames, or provider responses in this ledger.
 */
export async function recordAiUsageEvent(
  client: SupabaseClient,
  event: {
    userId: string;
    planId: VeloLearnPlanId;
    inputCharacters: number;
    outputCharacters: number;
  },
): Promise<boolean> {
  try {
    const { error } = await client.from("ai_usage_events").insert({
      user_id: event.userId,
      task_type: "study_pack",
      plan_id: event.planId,
      input_characters: event.inputCharacters,
      output_characters: event.outputCharacters,
    });
    return !error;
  } catch {
    return false;
  }
}
