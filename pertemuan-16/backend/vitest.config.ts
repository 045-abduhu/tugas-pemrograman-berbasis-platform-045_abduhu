import { defineConfig } from "vitest/config";

// `npm run build` mengompilasi src/ (termasuk file *.test.ts) ke dist/, jadi
// salinan hasil build harus dikecualikan agar tes tidak berjalan dua kali
// (dan gagal karena dist/ berformat CommonJS).
export default defineConfig({
  test: {
    exclude: ["**/node_modules/**", "**/dist/**"],
  },
});
