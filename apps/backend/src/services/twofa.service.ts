import { authenticator } from 'otplib';

// Small TOTP helper (RFC 6238) used by the /auth/2fa/* endpoints.
export const twoFactor = {
  generateSecret: () => authenticator.generateSecret(),
  otpauthUrl: (email: string, secret: string) => authenticator.keyuri(email, 'OpenHire', secret),
  verify: (token: string, secret: string): boolean => {
    try {
      return authenticator.verify({ token: String(token).trim(), secret });
    } catch {
      return false;
    }
  },
};

export default twoFactor;
