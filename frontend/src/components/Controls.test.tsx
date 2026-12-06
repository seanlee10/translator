import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DEFAULT_DIRECTION, DIRECTIONS } from "../directions";
import { Controls } from "./Controls";

type Props = Parameters<typeof Controls>[0];

const noop = () => {};

const baseProps = (over: Partial<Props> = {}): Props => ({
  active: false,
  status: "idle",
  devices: [],
  deviceId: null,
  onDeviceChange: noop,
  onToggle: noop,
  fontSize: 24,
  onFontSize: noop,
  provider: "anthropic",
  onProvider: noop,
  providers: [
    { id: "anthropic", label: "Claude Haiku 5.5", model: "m" },
    { id: "groq", label: "Qwen 3.6 · Groq", model: "q" },
  ],
  providersLoading: false,
  providersError: null,
  phrases: [],
  onOpenOverlay: noop,
  direction: "en>ko",
  onDirection: noop,
  exportDirection: DEFAULT_DIRECTION,
  ...over,
});

const render = (over: Partial<Props> = {}) =>
  renderToStaticMarkup(<Controls {...baseProps(over)} />);

/** The opening tag of the <select> with this id. */
const selectTag = (html: string, id: string): string => {
  const match = html.match(new RegExp(`<select[^>]*id="${id}"[^>]*>`));
  if (!match) throw new Error(`no select#${id}`);
  return match[0];
};

describe("the control panel dropdowns", () => {
  it("renders the direction as a select with one option per direction", () => {
    const html = render();
    expect(html).toContain('id="direction"');
    for (const d of DIRECTIONS) {
      expect(html).toContain(`>${d.label}</option>`);
    }
    expect(html).not.toContain('aria-label="Translation direction"');
  });

  it("locks the direction select while listening but not the model select", () => {
    const html = render({ active: true });
    expect(selectTag(html, "direction")).toContain("disabled");
    expect(selectTag(html, "model")).not.toContain("disabled");
  });

  it("renders the model as a select with one option per provider", () => {
    const html = render();
    expect(selectTag(html, "model")).toBeTruthy();
    expect(html).toContain(">Claude Haiku 5.5</option>");
    expect(html).toContain(">Qwen 3.6 · Groq</option>");
  });

  it("shows the message instead of a model select when no providers are configured", () => {
    const html = render({ providers: [] });
    expect(html).not.toContain('id="model"');
    expect(html).toContain("No translation model is configured");
  });

  it("does not crash when no provider is selected yet", () => {
    expect(() => render({ provider: null })).not.toThrow();
  });
});
