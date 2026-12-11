// Share a link that another installed copy can open. The gallery also accepts pasted links.
const portableLink = (text) => String(text ?? "").split(location.origin + "/").join("dexarena://game/");
Object.defineProperty(navigator, "share", {
  value: async ({ title, text, url }) => {
    DexArenaDevice.shareText(title || "DexArena", [text, portableLink(url)].filter(Boolean).join("\n"));
  },
});
Object.defineProperty(navigator, "clipboard", {
  value: { writeText: async (text) => DexArenaDevice.copyText(portableLink(text)) },
});
