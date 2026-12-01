import type { Meta, StoryObj } from "@storybook/react-vite";
import { XrayIcon } from "./XrayIcon";

const meta = {
  title: "Contract/XrayIcon",
  component: XrayIcon,
  args: { count: 321, onOpen: () => {}, onClose: () => {} },
  decorators: [
    (Story) => (
      <p style={{ fontSize: "1rem" }}>
        invoked contract CAS3…OWMA <Story />
      </p>
    ),
  ],
} satisfies Meta<typeof XrayIcon>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Shared: Story = {};

export const Single: Story = { args: { count: 1 } };

export const Large: Story = { args: { count: 12345 } };
