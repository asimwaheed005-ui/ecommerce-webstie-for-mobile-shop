import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({
  baseDirectory: import.meta.dirname,
});

const config = [
  {
    ignores: [".next/**", "node_modules/**"],
  },
  ...compat.extends("next/core-web-vitals"),
  {
    // Inventory images can be hosted on admin-selected domains.
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
];

export default config;
