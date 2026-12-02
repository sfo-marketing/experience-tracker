import { createClient } from '@neondatabase/neon-js';
import { config, isConfigValid } from '../../config/env';

type DbClient = ReturnType<typeof createClient>;

let client: DbClient | null = null;

/**
 * Returns null when Neon env vars are missing so callers can no-op instead
 * of crash-looping before the user has pasted real credentials into .env.local.
 * allowAnonymous lets the app read/write via RLS without a login flow,
 * matching the app's "no auth phase" scope.
 */
export function getDbClient(): DbClient | null {
  if (!isConfigValid()) return null;
  if (!client) {
    client = createClient({
      auth: {
        url: config.neonAuthUrl,
        allowAnonymous: true,
      },
      dataApi: {
        url: config.neonDataApiUrl,
      },
    });
  }
  return client;
}
