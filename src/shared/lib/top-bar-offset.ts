/**
 * Faixa fixa de terceiro no topo da página (hoje: a "barra flutuante" dos pop-ups
 * do RD Station, posição "embedded_top"). Ela é `position: fixed` com z-index
 * 99998 e cobre o header. O script do RD tenta empurrar o header gravando
 * `top` inline, mas mede antes de a imagem carregar (grava 105px para uma faixa
 * de 216px) e não desfaz ao fechar. Por isso o header mede a faixa por conta
 * própria (`useTopBarOffset`) e o CSS ignora o `top` inline do RD.
 */
export const TOP_BAR_SELECTOR = '[class*="rdstation-popup-position-embedded_top"]';

/** Variável CSS lida pelo header (`[data-site-header]` em globals.css). */
export const TOP_BAR_OFFSET_VAR = "--top-bar-offset";

export type TopBarBox = {
  top: number;
  bottom: number;
  height: number;
  /** `false` com display:none, visibility:hidden ou opacidade zero. */
  visible: boolean;
};

/**
 * Quanto o header deve descer: a base da faixa visível colada no topo da tela
 * mais baixa. Faixa escondida, vazia ou fora do topo não conta. Nunca passa de
 * `maxOffset` (o header não pode sair da tela por uma faixa gigante).
 */
export function topBarOffset(boxes: TopBarBox[], maxOffset: number): number {
  let offset = 0;
  for (const box of boxes) {
    if (!box.visible || box.height <= 0) continue;
    if (box.top > 1 || box.bottom <= 0) continue;
    offset = Math.max(offset, box.bottom);
  }
  return Math.round(Math.min(Math.max(offset, 0), Math.max(maxOffset, 0)));
}
