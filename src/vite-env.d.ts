/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MAPBOX_TOKEN: string;
  readonly VITE_MAPBOX_STYLE_URL: string;
  readonly VITE_NEON_DATA_API_URL: string;
  readonly VITE_NEON_AUTH_URL: string;
  readonly VITE_APP_TITLE?: string;
  readonly VITE_APP_SUBTITLE?: string;
  readonly VITE_DEFAULT_MAP_CENTER_LNG: string;
  readonly VITE_DEFAULT_MAP_CENTER_LAT: string;
  readonly VITE_DEFAULT_MAP_ZOOM: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
