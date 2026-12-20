import {defineConfig} from 'vite';
import{productAccountsEnabled,accountEntryPlugin}from'./scripts/account-entry.mjs';
import {fileURLToPath} from 'node:url';
import {publicRevision} from './scripts/public-revision.mjs';
export default defineConfig({
  root: 'web',
  plugins:[accountEntryPlugin()],
  define: {__PRODUCT_ACCOUNTS_ENABLED__: productAccountsEnabled,__PUBLIC_REVISION__: JSON.stringify(publicRevision(fileURLToPath(new URL('./public',import.meta.url))))},
  publicDir: '../public',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {input: {main:'web/index.html',tower:'web/tower.html',relay:'web/relay.html',quay:'web/quay.html',watch:'web/watch.html',freight:'web/freight.html',bounce:'web/bounce.html',hannover:'web/hannover.html',schwerin:'web/schwerin.html',potsdam:'web/potsdam.html',salvage:'web/salvage.html',bridge:'web/bridge.html',bremen:'web/bremen.html',scenarios:'web/scenarios.html',race:'web/race.html',gallery:'web/gallery.html',berlin:'web/berlin.html',frankfurt:'web/frankfurt.html',lubeck:'web/lubeck.html'},output: {manualChunks: {three: ['three']}}}
  }
});
