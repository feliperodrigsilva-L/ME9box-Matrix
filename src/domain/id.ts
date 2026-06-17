// Stable id generator. Mirrors the prototype's id shape so that data migrated
// from older versions retains familiar-looking ids (visible if the user
// inspects localStorage). No security significance.

export function newMemberId(): string {
  return 'm' + Date.now() + Math.random().toString(36).slice(2, 6)
}
