import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Add them to .env locally and to Vercel → Settings → Environment Variables."
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

// Lets `db.default` and `import supabase from "./database"` both work.
export default supabase;

export async function listConversations() {
  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .order("last_message_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function createConversation(title, mode) {
  const { data, error } = await supabase
    .from("conversations")
    .insert({ title, mode })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function toggleConversationStar(id, starred) {
  const { error } = await supabase.from("conversations").update({ starred }).eq("id", id);
  if (error) throw error;
}

export async function deleteConversation(id) {
  const { error } = await supabase.from("conversations").delete().eq("id", id);
  if (error) throw error;
}

export async function listMessages(conversationId) {
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data;
}

// Now returns the saved row (with id and created_at).
export async function saveMessage(conversationId, type, text, files = []) {
  const { data, error } = await supabase
    .from("messages")
    .insert({ conversation_id: conversationId, type, text, files })
    .select()
    .single();
  if (error) throw error;

  // Keep the sidebar order correct after a reload.
  await supabase
    .from("conversations")
    .update({ last_message_at: data.created_at })
    .eq("id", conversationId);

  return data;
}

// Delete one message (used by regenerate to replace the old bot reply).
export async function deleteMessage(id) {
  const { error } = await supabase.from("messages").delete().eq("id", id);
  if (error) throw error;
}

// Delete a message and everything after it (used by edit & resend).
export async function deleteMessagesFrom(conversationId, createdAt) {
  const { error } = await supabase
    .from("messages")
    .delete()
    .eq("conversation_id", conversationId)
    .gte("created_at", createdAt);
  if (error) throw error;
}