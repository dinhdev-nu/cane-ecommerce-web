import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Compiler API consumers stay in this workspace; the app uses TypeScript 7.
const config = [...nextVitals, ...nextTs];

export default config;
