import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

// Génère les icônes PNG (téléphone, iPhone, Android) à partir de public/favicon.svg
// Commande : npm run icons
export default defineConfig({
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: { background: '#07060f' } },
    apple: { ...minimal2023Preset.apple, resizeOptions: { background: '#07060f' } },
  },
  images: ['public/favicon.svg'],
})
