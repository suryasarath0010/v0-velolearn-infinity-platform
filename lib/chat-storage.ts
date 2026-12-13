// Chats are local prototype data kept in this browser only. They are stored
// under a key that includes the signed-in user's id, so two people sharing a
// browser never see each other's chats, and sign-out clears them.
export const CHAT_STORAGE_BASE_KEY = "velolearn.ai-chat.conversations.v1";

export function chatStorageKey(userId: string | null | undefined): string {
  return userId ? `${CHAT_STORAGE_BASE_KEY}:${userId}` : CHAT_STORAGE_BASE_KEY;
}
