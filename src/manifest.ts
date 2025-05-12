import { defineManifest } from '@crxjs/vite-plugin'
import packageData from '../package.json'

//@ts-ignore
const isDev = process.env.NODE_ENV == 'development'

export default defineManifest({
  name: `${packageData.displayName || packageData.name}${isDev ? ` ➡️ Dev` : ''}`,
  description: packageData.description,
  version: packageData.version,
  manifest_version: 3,
  action: {
  },
  background: {
    service_worker: 'background.ts',
    type: 'module',
  },
  web_accessible_resources: [
    {
      resources: ["assets/*", "*.js", "*.css"],
      matches: ["<all_urls>"]
    }
  ],
  side_panel: {
    default_path: 'index.html',
  },
  permissions: ['sidePanel', 'storage', 'tabs', 'activeTab', 'scripting', 'contextMenus', 'notifications'],
})
