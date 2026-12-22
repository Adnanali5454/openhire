// Columns that must never leave the server, whichever query loaded the row.
const SECRET_COLUMNS = new Set([
  'passwordHash',
  'twoFactorSecret',
  'googleAccessToken',
  'googleRefreshToken',
  'googleCalendarToken',
  'linkedinAccessToken',
]);

/** JSON replacer used for every API response, so an `include: { user: true }` cannot leak credentials. */
export function hideSecrets(key: string, value: unknown) {
  return SECRET_COLUMNS.has(key) ? undefined : value;
}
