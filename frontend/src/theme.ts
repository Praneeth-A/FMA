// theme.ts
import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        brand: {
          50: { value: "#e9f2ff" },
          100: { value: "#c7d9ff" },
          200: { value: "#a3bfff" },
          300: { value: "#7fa5ff" },
          400: { value: "#5b8cff" },
          500: { value: "#3e72ff" },
          600: { value: "#2f53db" },
          700: { value: "#2139a8" },
          800: { value: "#122074" },
          900: { value: "#070d44" },
        },
      },
      fonts: {
        heading: { value: "'Open Sans', sans-serif" },
        body: { value: "'Rubik', sans-serif" },
      },
    },
  },
});

const system = createSystem(defaultConfig, config);

export default system;

