const tseslint = require("typescript-eslint");

module.exports = [
  ...tseslint.configs.recommended,
  {
    ignores: ["dist/**"]
  }
];
