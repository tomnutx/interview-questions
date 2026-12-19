// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import sitemap from '@astrojs/sitemap';


export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://interview.tomnut.com',
  trailingSlash: 'always',
  vite: {
    plugins: [tailwindcss()]
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: 'one-light',
        dark: 'github-dark',
      },
      wrap: true,
    },
  },

  integrations: [sitemap()]
});
