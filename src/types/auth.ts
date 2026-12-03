export interface LoginRequest {
  membershipId: string;
  password: string;
  keepLoggedIn: boolean;
  /** From a remembered computer, to skip the email code. */
  deviceToken?: string;
  /** Sent from a co-op's own login page, so only its people get in there. */
  cooperativeId?: string;
}

export type UserRole = "super_admin" | "admin" | "member" | "support";

export interface AuthenticatedMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  /** The named co-op/platform role assigned to this account, e.g. "Vice President". */
  roleName?: string | null;
  avatarUrl?: string;
  /** Null for super_admin/support. The co-op identifier can differ from an admin's login id;
   * regular members also use this to identify their co-operative. */
  cooperativeId?: string | null;
  /** Only ever set for role "admin" — null for super_admin/member. */
  subscriptionActive?: boolean | null;
  subscriptionExpiresAt?: string | null;
  /** Only ever set for role "support" (platform staff) — the modules their assigned
   * PlatformRole grants access to. Null for every other role. */
  permissionModules?: string[] | null;
  /** True until they replace a password they were given with their own. */
  mustChangePassword?: boolean;
}

export interface LoginResponse {
  member: AuthenticatedMember;
  token: string;
  /** Set when the person asked this computer to be remembered. */
  deviceToken?: string | null;
}

/** The password was right; a code was emailed and is needed to finish. */
export interface LoginCodeRequired {
  codeRequired: true;
  challengeId: string;
  /** Partly hidden, e.g. "a***@gmail.com". */
  email: string;
}

export interface VerifyLoginCodeRequest {
  challengeId: string;
  code: string;
  rememberDevice: boolean;
}

/** What anyone may see of a co-op before logging in. */
export interface CoopIdentity {
  id: string;
  name: string;
  logoUrl: string | null;
  shortCode: string | null;
  brandColor: string | null;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetResponse {
  message: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface VerifyOtpResponse {
  resetToken: string;
}

export interface ResetPasswordRequest {
  resetToken: string;
  newPassword: string;
}

export interface ResetPasswordResponse {
  message: string;
}
