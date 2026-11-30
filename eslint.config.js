import globals from "globals";

// Only what catches real breakage: names that do not exist, and leftovers.
export default [{
    files: ["src/**/*.js", "tests/**/*.mjs", "scripts/**/*.mjs"],
    languageOptions: { sourceType: "module", globals: { ...globals.browser, ...globals.node, ...globals.serviceworker, __ASSETS__: "readonly" } },
    rules: { "no-undef": "error", "no-unused-vars": ["error", { args: "none", caughtErrors: "none" }] }
}];
