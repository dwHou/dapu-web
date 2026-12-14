import { defineConfig } from 'astro/config';
import { deploymentConfig } from './src/lib/deployment.mjs';

export default defineConfig({
  ...deploymentConfig(process.env),
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'never' },
});
