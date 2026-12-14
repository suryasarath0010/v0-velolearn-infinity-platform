export function passwordChangeSuccessMessage(otherSessionsRevoked: boolean): string {
  if (otherSessionsRevoked) {
    return "Your password was changed, and other sessions were signed out.";
  }

  return "Your password was changed, but we couldn't confirm that other devices were signed out. For safety, sign out of your account on any other devices you use.";
}
