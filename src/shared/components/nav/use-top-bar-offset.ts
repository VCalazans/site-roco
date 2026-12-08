"use client";

import { useEffect } from "react";
import {
  TOP_BAR_OFFSET_VAR,
  TOP_BAR_SELECTOR,
  topBarOffset,
  type TopBarBox,
} from "@/shared/lib/top-bar-offset";

/** O header nunca desce mais que 60% da tela, mesmo com uma faixa enorme. */
const MAX_OFFSET_RATIO = 0.6;

function boxOf(element: Element): TopBarBox {
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  return {
    top: rect.top,
    bottom: rect.bottom,
    height: rect.height,
    visible:
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      Number(style.opacity) !== 0,
  };
}

/**
 * Mantém `--top-bar-offset` (no `<html>`) igual à altura da faixa fixa de
 * terceiro no topo (pop-up "barra" do RD Station). Recalcula quando a faixa
 * entra, muda de tamanho (a imagem carrega), fecha ou some, e no resize.
 * Sem faixa, a variável fica em 0 e o header continua no topo.
 */
export function useTopBarOffset(): void {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    let observed: Element[] = [];

    const apply = () => {
      frame = 0;
      const bars = Array.from(document.querySelectorAll(TOP_BAR_SELECTOR));
      const offset = topBarOffset(bars.map(boxOf), window.innerHeight * MAX_OFFSET_RATIO);
      root.style.setProperty(TOP_BAR_OFFSET_VAR, `${offset}px`);
      watch(bars);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };

    // A faixa muda de tamanho sozinha (imagem carregando) e o RD a esconde por
    // estilo/classe ao fechar: observa cada faixa encontrada.
    const resizeObserver = new ResizeObserver(schedule);
    const barObserver = new MutationObserver(schedule);
    const watch = (bars: Element[]) => {
      if (bars.length === observed.length && bars.every((b, i) => b === observed[i])) return;
      resizeObserver.disconnect();
      barObserver.disconnect();
      for (const bar of bars) {
        resizeObserver.observe(bar);
        barObserver.observe(bar, { attributes: true, attributeFilter: ["style", "class"] });
      }
      observed = bars;
    };

    // O RD injeta os pop-ups em contêineres filhos do <body>, depois do load.
    const bodyObserver = new MutationObserver(schedule);
    bodyObserver.observe(document.body, { childList: true, subtree: true });

    window.addEventListener("resize", schedule);
    apply();

    return () => {
      if (frame) cancelAnimationFrame(frame);
      bodyObserver.disconnect();
      resizeObserver.disconnect();
      barObserver.disconnect();
      window.removeEventListener("resize", schedule);
      root.style.removeProperty(TOP_BAR_OFFSET_VAR);
    };
  }, []);
}
