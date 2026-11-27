/**
 * Qualidade mínima dos dados de um lead (2026-11-27).
 *
 * O Turnstile barra robôs, mas não quem digita lixo para pegar o catálogo
 * ("sdfsdfs sd", "dkfhhfjdshf@gmail.com"). Estas regras recusam só o que é
 * claramente digitação aleatória — nome real nunca deve cair aqui. Na dúvida,
 * a regra deixa passar.
 *
 * Módulo puro (sem I/O): usado pelo schema do servidor (`contact-submit`,
 * `representative-register`) e pelos formulários do site.
 */

/** Vogais (com acento) e `y`, que faz papel de vogal em nomes ("Wyn", "Lynn"). */
const VOWEL = /[aeiouyáàâãäéèêëíìîïóòôõöúùûüýÿ]/u;

/** Tratamentos e abreviações sem vogal aceitos no nome. */
const NAME_ABBREVIATIONS = new Set(["jr", "sr", "mr", "mrs", "ms", "dr", "srta"]);

/**
 * Sequências de teclado de 4 letras, lidas nos dois sentidos. A linha de cima
 * do QWERTY entra só pelas pontas: "wert"/"erty" aparecem em nomes reais
 * ("Wertheimer", "Liberty").
 */
const KEYBOARD_LINES = ["asdfghjkl", "zxcvbnm", "qwer", "uiop"];
const KEYBOARD_RUN = 4;

const KEYBOARD_SEQUENCES: ReadonlySet<string> = (() => {
  const found = new Set<string>();
  for (const row of KEYBOARD_LINES) {
    for (const line of [row, [...row].reverse().join("")]) {
      for (let i = 0; i + KEYBOARD_RUN <= line.length; i++) found.add(line.slice(i, i + KEYBOARD_RUN));
    }
  }
  return found;
})();

function hasKeyboardRun(word: string): boolean {
  for (let i = 0; i + KEYBOARD_RUN <= word.length; i++) {
    if (KEYBOARD_SEQUENCES.has(word.slice(i, i + KEYBOARD_RUN))) return true;
  }
  return false;
}

/**
 * Trecho repetido: palavra inteira feita de um trecho de 3+ letras repetido
 * ("asdasd", "abcabc") ou trecho de 3+ consoantes repetido em qualquer ponto
 * ("xsdfsdf"). "Barbara" passa: o trecho "bar" tem vogal e a palavra não é
 * só ele repetido.
 */
function hasRepeatedChunk(word: string): boolean {
  if (/^(\p{L}{3,})\1+$/u.test(word)) return true;
  const consonants = /(\p{L}{3,})\1/gu;
  for (const match of word.matchAll(consonants)) {
    if (!VOWEL.test(match[1])) return true;
  }
  return false;
}

/** Mesma letra 3+ vezes seguidas ("aaa", "kkkk"). */
const REPEATED_LETTER = /(\p{L})\1\1/u;

function lettersOf(value: string): string {
  return value.toLocaleLowerCase("pt-BR").normalize("NFC");
}

/**
 * `true` quando o nome tem cara de digitação aleatória: palavra de 3+ letras
 * sem vogal, sequência de teclado ("asdf"), trecho repetido ("sdfsdf") ou a
 * mesma letra três vezes.
 */
export function looksLikeGibberishName(value: string): boolean {
  const words = lettersOf(value)
    .split(/[\s'’.-]+/u)
    .filter(Boolean);
  if (words.length === 0) return true;

  for (const word of words) {
    if (NAME_ABBREVIATIONS.has(word)) continue;
    if (word.length >= 3 && !VOWEL.test(word)) return true;
    if (hasKeyboardRun(word)) return true;
    if (hasRepeatedChunk(word)) return true;
    if (REPEATED_LETTER.test(word)) return true;
  }
  return false;
}

/** Trecho só de letras, sem vogal, a partir do qual o e-mail é recusado. */
const EMAIL_CONSONANT_RUN = 7;

/**
 * `true` quando a parte antes do `@` tem cara de digitação aleatória: trecho
 * de 7+ letras sem vogal ("dkfhhfjdshf"), sequência de teclado ("asdf") ou
 * trecho repetido. Iniciais curtas ("jcm", "rcs2020") passam.
 */
export function looksLikeGibberishEmail(value: string): boolean {
  const at = value.lastIndexOf("@");
  if (at <= 0) return false;
  const local = lettersOf(value.slice(0, at));

  for (const chunk of local.split(/[^\p{L}]+/u).filter(Boolean)) {
    if (chunk.length >= EMAIL_CONSONANT_RUN && !VOWEL.test(chunk)) return true;
    if (hasKeyboardRun(chunk)) return true;
    if (hasRepeatedChunk(chunk)) return true;
  }
  return false;
}

/** DDDs em uso no Brasil (Anatel). */
const VALID_DDDS = new Set([
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35, 37, 38, 41, 42, 43, 44,
  45, 46, 47, 48, 49, 51, 53, 54, 55, 61, 62, 63, 64, 65, 66, 67, 68, 69, 71, 73, 74, 75, 77, 79, 81,
  82, 83, 84, 85, 86, 87, 88, 89, 91, 92, 93, 94, 95, 96, 97, 98, 99,
]);

/**
 * Telefone brasileiro que pode existir: DDD em uso, celular com 9 dígitos
 * começando em 9, fixo com 8 dígitos começando de 2 a 5, e sem número de um
 * dígito só ("99999-9999").
 */
export function isPlausiblePhoneBR(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  if (digits.length !== 10 && digits.length !== 11) return false;
  if (!VALID_DDDS.has(Number(digits.slice(0, 2)))) return false;

  const number = digits.slice(2);
  if (/^(\d)\1+$/.test(number)) return false;
  if (number.length === 9) return number[0] === "9";
  return number[0] >= "2" && number[0] <= "5";
}
