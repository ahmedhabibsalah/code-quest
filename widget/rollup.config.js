import resolve from "@rollup/plugin-node-resolve";
import typescript from "@rollup/plugin-typescript";
import postcss from "rollup-plugin-postcss";
import terser from "@rollup/plugin-terser";

const configs = [
  // UMD build
  {
    input: "src/index.ts",
    output: {
      file: "dist/price-drop-widget.umd.js",
      format: "umd",
      name: "PriceDropWidget",
    },
    plugins: [
      resolve(),
      typescript({ tsconfig: "./tsconfig.json" }),
      postcss({ inject: true, minimize: true }),
    ],
  },
  // UMD minified
  {
    input: "src/index.ts",
    output: {
      file: "dist/price-drop-widget.umd.min.js",
      format: "umd",
      name: "PriceDropWidget",
    },
    plugins: [
      resolve(),
      typescript({ tsconfig: "./tsconfig.json" }),
      postcss({ inject: true, minimize: true }),
      terser(),
    ],
  },
  // ESM build
  {
    input: "src/index.ts",
    output: {
      file: "dist/price-drop-widget.esm.js",
      format: "esm",
    },
    plugins: [
      resolve(),
      typescript({ tsconfig: "./tsconfig.json" }),
      postcss({ inject: true, minimize: true }),
    ],
  },
  // ESM minified
  {
    input: "src/index.ts",
    output: {
      file: "dist/price-drop-widget.esm.min.js",
      format: "esm",
    },
    plugins: [
      resolve(),
      typescript({ tsconfig: "./tsconfig.json" }),
      postcss({ inject: true, minimize: true }),
      terser(),
    ],
  },
];

export default configs;
