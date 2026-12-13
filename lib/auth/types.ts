export type AuthProvider = "google" | "apple" | "github";

export interface EmailCredentials {
  email: string;
  password: string;
}

// `ok` says whether the action was accepted. `message` is safe to show to the
// person. `needsEmailConfirmation` is set when sign-up succeeded but the
// address must be confirmed before signing in.
export interface AuthResult {
  ok: boolean;
  message: string;
  needsEmailConfirmation?: boolean;
}

export interface AuthClientAdapter {
  readonly configured: boolean;
  signInWithEmail(credentials: EmailCredentials, next: string): Promise<AuthResult>;
  signUpWithEmail(credentials: EmailCredentials, next: string): Promise<AuthResult>;
  signInWithProvider(provider: AuthProvider, next: string): Promise<AuthResult>;
  requestPasswordReset(email: string): Promise<AuthResult>;
  // The reset link signs the person in for this one purpose, so no token is
  // passed here: the current (recovery) session authorises the change.
  hasSession(): Promise<boolean>;
  updatePassword(password: string): Promise<AuthResult>;
  updateEmail(email: string): Promise<AuthResult>;
  updateDisplayName(name: string): Promise<AuthResult>;
  resendVerificationEmail(email: string): Promise<AuthResult>;
  signOut(): Promise<AuthResult>;
}
