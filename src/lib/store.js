import { supabase } from "./supabase";

export function pairId(a, b) {
  return [a, b].sort().join("__");
}

export async function getProfile(code) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("code", code)
    .maybeSingle();
  if (error) {
    console.error("getProfile failed:", error);
    return null;
  }
  return data;
}

export async function upsertProfile(code, patch) {
  const { error } = await supabase
    .from("profiles")
    .upsert({ code, ...patch, updated_at: new Date().toISOString() });
  if (error) console.error("upsertProfile failed:", error);
}

export async function getPairing(code) {
  const { data, error } = await supabase
    .from("pairings")
    .select("partner_code")
    .eq("code", code)
    .maybeSingle();
  if (error) {
    console.error("getPairing failed:", error);
    return null;
  }
  return data?.partner_code || null;
}

export async function setPairing(codeA, codeB) {
  const updated_at = new Date().toISOString();
  const { error } = await supabase.from("pairings").upsert([
    { code: codeA, partner_code: codeB, updated_at },
    { code: codeB, partner_code: codeA, updated_at },
  ]);
  if (error) console.error("setPairing failed:", error);
}

export async function getMessages(pid) {
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("pair_id", pid)
    .order("created_at", { ascending: true });
  if (error) {
    console.error("getMessages failed:", error);
    return [];
  }
  return data;
}

export async function sendMessage(pid, fromCode, text, time) {
  const { error } = await supabase
    .from("messages")
    .insert({ pair_id: pid, from_code: fromCode, text, time });
  if (error) console.error("sendMessage failed:", error);
}

export async function getUpdates(pid) {
  const { data, error } = await supabase
    .from("updates")
    .select("*")
    .eq("pair_id", pid)
    .order("created_at", { ascending: false });
  if (error) {
    console.error("getUpdates failed:", error);
    return [];
  }
  return data;
}

export async function postUpdate(pid, fromCode, avatar, text, time) {
  const { error } = await supabase
    .from("updates")
    .insert({ pair_id: pid, from_code: fromCode, avatar, text, time });
  if (error) console.error("postUpdate failed:", error);
}

export async function sendHeart(pid, fromCode) {
  const { error } = await supabase
    .from("hearts")
    .insert({ pair_id: pid, from_code: fromCode });
  if (error) console.error("sendHeart failed:", error);
}

// Subscribe to new rows for a given pair on a given table.
// Returns an unsubscribe function.
export function subscribeToTable(table, pid, onInsert) {
  const channel = supabase
    .channel(`${table}-${pid}`)
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table, filter: `pair_id=eq.${pid}` },
      (payload) => onInsert(payload.new)
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
