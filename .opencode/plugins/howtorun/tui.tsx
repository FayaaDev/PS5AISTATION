import { Plugin } from "@opencode/plugin/tui";

const guide = new URL("../../../docs/getting-started.md", import.meta.url);

export default Plugin.define({
  id: "ps5aistation.howtorun",
  setup(context) {
    context.keymap.layer(() => ({
      mode: "global",
      commands: [{
        id: "ps5aistation.howtorun",
        title: "Show DNS, PS5LLM and Telegram run instructions",
        slash: { name: "howtorun" },
        async run() {
          const instructions = await Bun.file(guide).text().catch(() => "");
          if (!instructions.trim()) {
            await context.ui.dialog.alert({
              title: "PS5AIStation",
              message: "Could not read docs/getting-started.md. Check your project files.",
            });
            return;
          }
          context.ui.dialog.show(() => (
            <scrollbox height={Math.max(5, context.renderer.height - 10)} focused>
              <text wrapMode="word">{instructions}</text>
            </scrollbox>
          ));
          context.ui.dialog.set({ size: "xlarge", centered: true });
        },
      }],
    }));
  },
});
