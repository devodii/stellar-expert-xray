import type { Preview } from "@storybook/react-vite";

// The explorer sets these on :root. Copied from stellar-expert/ui-framework (MIT) so the stories
// look like they do on the page.
const THEMES = `
:root {
  --color-primary: #0691b7;
  --color-highlight: #08b5e5;
  --color-dimmed: #999;
}
:root[data-theme='day'] {
  --color-bg: #fff;
  --color-dashboard-bg: #f5f5f5;
  --color-alt-bg: #f2fcff;
  --color-alt-border: #e8e8e8;
  --color-text: #333;
  --color-contrast-border: #d8dadb;
  --color-backdrop: rgba(0, 0, 0, 0.35);
}
:root[data-theme='night'] {
  --color-bg: #1b414a;
  --color-dashboard-bg: #272c2e;
  --color-alt-bg: #12363f;
  --color-alt-border: #2f464c;
  --color-text: #eee;
  --color-contrast-border: #535759;
  --color-backdrop: rgba(0, 0, 0, 0.25);
}
body {
  margin: 0;
  color: var(--color-text);
  background: var(--color-dashboard-bg);
  font-family: sans-serif;
}
`;

const style = document.createElement("style");
style.textContent = THEMES;
document.head.append(style);

const preview: Preview = {
  parameters: { layout: "padded" },
  globalTypes: {
    theme: {
      description: "Explorer theme",
      toolbar: {
        title: "Theme",
        items: [
          { value: "night", title: "Night" },
          { value: "day", title: "Day" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "night" },
  decorators: [
    (Story, context) => {
      document.documentElement.dataset.theme = String(
        context.globals.theme ?? "night",
      );
      return <Story />;
    },
  ],
};

export default preview;
