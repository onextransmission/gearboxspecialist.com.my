import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://gearboxspecialist.com.my',
  trailingSlash: 'always',
  compressHTML: true,
  integrations: [
    tailwind({ applyBaseStyles: false }),
    sitemap(),
  ],
});
