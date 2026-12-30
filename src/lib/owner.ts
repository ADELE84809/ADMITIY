// Legacy tables require a stable, unique session_id. Authorization always uses user_id.
export function owner(userId: string) {
  if (!userId) throw new Error('Sign in to save your work.')
  return { user_id: userId, session_id: 'account:' + userId }
}
