import { solvro } from "@solvro/config/eslint";

export default await solvro(
  {
    rules: {
      "import/named": "off",
    },
  },
  {
    // Next.js requires a default export here; @solvro/config's list of app
    // router files (page, layout, error, ...) misses global-error.
    files: ["**/app/global-error.{js,jsx,ts,tsx}"],
    rules: {
      "import/no-default-export": "off",
    },
  },
);
