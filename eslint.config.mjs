import {
  defaultConfig,
  designPlugin,
  designRules,
} from "@caido/eslint-config";

/** @type {import('eslint').Linter.Config } */
export default [
  ...defaultConfig(),
  {
    files: ["packages/frontend/src/**/*.{ts,vue}"],
    plugins: { design: designPlugin },
    rules: designRules,
  },
  {
    files: [
      "packages/frontend/src/components/RequestViewMode/Container.vue",
      "packages/frontend/src/components/ResponseViewMode/Container.vue",
    ],
    rules: {
      "vue/no-v-html": "off",
    },
  },
];
