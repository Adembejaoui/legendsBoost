// Tailwind normally runs through the @tailwindcss/turbopack loader (next.config.ts).
// Webpack builds (`npm run build:hostinger`, used on Hostinger, where Turbopack's
// loader process cannot start) ignore that loader, so Tailwind runs as a PostCSS
// plugin there instead. Under Turbopack this config has no plugins, so CSS is not
// processed twice.
const isWebpackBuild = process.argv.includes("--webpack");

export default {
  plugins: isWebpackBuild ? { "@tailwindcss/postcss": {} } : {},
};
