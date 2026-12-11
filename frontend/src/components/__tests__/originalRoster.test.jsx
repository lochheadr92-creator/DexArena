import { act } from "react";
import { createRoot } from "react-dom/client";
import { GameProvider, useGame } from "@/context/GameContext";
import { CreatureCard } from "@/components/CreatureCard";
import { defaultSave } from "@/lib/save";

jest.mock("@/lib/daily", () => ({
  ...jest.requireActual("@/lib/daily"),
  buildDaily: () => new Promise(() => {}),
}));

const saveKey = "arenadex.save.original.v1";
let root, container, game;

function CardProbe() {
  game = useGame();
  const locked = game.list.find((c) => !game.unlockedIds.has(c.id));
  return locked ? <CreatureCard creature={locked} locked onSelect={() => {}} onDetails={() => {}} /> : null;
}

beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  localStorage.clear();
  container = document.createElement("div");
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  localStorage.clear();
  delete global.IS_REACT_ACT_ENVIRONMENT;
});

test.each([null, "pokemon"])("loads only Originals with saved roster preference %s", (preference) => {
  if (preference) localStorage.setItem("arenadex.roster.v1", preference);
  const legacy = JSON.stringify({ ...defaultSave(), team: [25], totalWins: 99 });
  localStorage.setItem("arenadex.save.v1", legacy);
  localStorage.setItem(saveKey, JSON.stringify({ ...defaultSave(), totalWins: 3 }));
  act(() => root.render(<GameProvider><CardProbe /></GameProvider>));
  expect(game.list).toHaveLength(150);
  expect(game.list.every((c) => c.roster === "original")).toBe(true);
  expect(game.save.totalWins).toBe(3);
  expect(localStorage.getItem("arenadex.save.v1")).toBe(legacy);
  const card = container.querySelector('[data-locked="true"]');
  const img = card.querySelector("img");
  expect(img.getAttribute("src")).toMatch(/^\/original\//);
  expect(img.classList.contains("silhouette")).toBe(false);
  const id = game.list.find((c) => c.displayName === img.alt).id;
  expect(game.toggleTeam(id)).toBe("locked");
  expect(game.save.team).toEqual([]);
  expect(game.importSave(JSON.parse(legacy))).toMatch(/outside the Original roster/);
  expect(game.save.totalWins).toBe(3);
});
