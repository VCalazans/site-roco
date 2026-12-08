import { describe, expect, it } from "vitest";
import { topBarOffset, type TopBarBox } from "@/shared/lib/top-bar-offset";

const bar = (over: Partial<TopBarBox> = {}): TopBarBox => ({
  top: 0,
  bottom: 216.36,
  height: 216.36,
  visible: true,
  ...over,
});

describe("topBarOffset", () => {
  it("sem faixa, o header fica no topo", () => {
    expect(topBarOffset([], 800)).toBe(0);
  });

  it("desce até a base da faixa visível (arredondado)", () => {
    expect(topBarOffset([bar()], 800)).toBe(216);
  });

  it("ignora faixa escondida ou sem altura (fechada)", () => {
    expect(topBarOffset([bar({ visible: false })], 800)).toBe(0);
    expect(topBarOffset([bar({ height: 0, bottom: 0 })], 800)).toBe(0);
  });

  it("ignora faixa que não está colada no topo", () => {
    expect(topBarOffset([bar({ top: 300, bottom: 400 })], 800)).toBe(0);
  });

  it("usa a mais baixa quando há duas", () => {
    expect(topBarOffset([bar({ bottom: 60, height: 60 }), bar()], 800)).toBe(216);
  });

  it("nunca passa do teto", () => {
    expect(topBarOffset([bar({ bottom: 900, height: 900 })], 500)).toBe(500);
  });
});
