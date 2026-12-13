export type AuthProvider = "google" | "apple" | "github";

export interface EmailCredentials {
  email: string;
  password: string;
}

export interface AuthResult {
  ok: boolean;
  message: string;
}

export interface AuthClientAdapter {
  signInWithEmail(credentials: EmailCredentials): Promise<AuthResult>;
  signUpWithEmail(credentials: EmailCredentials): Promise<AuthResult>;
  signInWithProvider(provider: AuthProvider): Promise<AuthResult>;
  requestPasswordReset(email: string): Promise<AuthResult>;
  resetPassword(token: string, password: string): Promise<AuthResult>;
  resendVerificationEmail(email: string): Promise<AuthResult>;
  signOut(): Promise<AuthResult>;
}
