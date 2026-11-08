import { defineConfig, globalIgnores } from "eslint/config";
import nextConfig from "@cane/eslint-config";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextConfig,
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "output/playwright/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
