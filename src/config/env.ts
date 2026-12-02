export interface AppConfig {
  mapboxToken: string;
  mapboxStyleUrl: string;
  neonDataApiUrl: string;
  neonAuthUrl: string;
  appTitle: string;
  appSubtitle: string;
  defaultCenter: { lng: number; lat: number };
  defaultZoom: number;
}

function readNumber(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export const config: AppConfig = {
  mapboxToken: import.meta.env.VITE_MAPBOX_TOKEN ?? '',
  mapboxStyleUrl: import.meta.env.VITE_MAPBOX_STYLE_URL || 'mapbox://styles/mapbox/light-v11',
  neonDataApiUrl: import.meta.env.VITE_NEON_DATA_API_URL ?? '',
  neonAuthUrl: import.meta.env.VITE_NEON_AUTH_URL ?? '',
  appTitle: import.meta.env.VITE_APP_TITLE || 'Property Numbering',
  appSubtitle: import.meta.env.VITE_APP_SUBTITLE || 'Export Project',
  defaultCenter: {
    lng: readNumber(import.meta.env.VITE_DEFAULT_MAP_CENTER_LNG, -79.3832),
    lat: readNumber(import.meta.env.VITE_DEFAULT_MAP_CENTER_LAT, 43.6532),
  },
  defaultZoom: readNumber(import.meta.env.VITE_DEFAULT_MAP_ZOOM, 12),
};

export function isConfigValid(): boolean {
  return Boolean(config.mapboxToken && config.neonDataApiUrl && config.neonAuthUrl);
}

export function missingConfigKeys(): string[] {
  const missing: string[] = [];
  if (!config.mapboxToken) missing.push('VITE_MAPBOX_TOKEN');
  if (!config.neonDataApiUrl) missing.push('VITE_NEON_DATA_API_URL');
  if (!config.neonAuthUrl) missing.push('VITE_NEON_AUTH_URL');
  return missing;
}
