import { describe, expect, it } from "vitest";
import { isPlausiblePhoneBR, looksLikeGibberishEmail, looksLikeGibberishName } from "./lead-quality";

describe("looksLikeGibberishName", () => {
  it.each([
    "sdfsdfs sd",
    "asdf",
    "Joao asdfg",
    "asdasd",
    "qwer ty",
    "kkkk",
    "Maria Xptz",
    "zxcvb",
    "   ",
  ])("recusa %j", (name) => {
    expect(looksLikeGibberishName(name)).toBe(true);
  });

  it.each([
    "Ana",
    "João da Silva",
    "Bárbara Schmidt",
    "Barbara Wertheimer",
    "Maria D'Ávila",
    "José Jr.",
    "Lynn Nguyen",
    "Ng Wei",
    "Liberty Andrade",
    "Kristiane Schwarzkopf",
    "Mr. John Smith",
    "Lulu Bebe",
    "Anne-Marie",
  ])("aceita %j", (name) => {
    expect(looksLikeGibberishName(name)).toBe(false);
  });
});

describe("looksLikeGibberishEmail", () => {
  it.each(["dkfhhfjdshf@gmail.com", "asdf123@hotmail.com", "sdfsdf@x.com.br", "qwer.ty@uol.com.br"])(
    "recusa %j",
    (email) => {
      expect(looksLikeGibberishEmail(email)).toBe(true);
    }
  );

  it.each([
    "joao.silva@empresa.com.br",
    "jcm@roco.com.br",
    "rcs2020@gmail.com",
    "compras+site@loja.com",
    "schwarz@uol.com.br",
    "liberty@x.com",
  ])("aceita %j", (email) => {
    expect(looksLikeGibberishEmail(email)).toBe(false);
  });
});

describe("isPlausiblePhoneBR", () => {
  it.each(["(47) 99876-5432", "(47) 3335-2012", "(62) 4646-8466", "11987654321"])("aceita %j", (phone) => {
    expect(isPlausiblePhoneBR(phone)).toBe(true);
  });

  it.each([
    "(20) 99876-5432",
    "(00) 3335-2012",
    "(47) 89876-5432",
    "(47) 9335-2012",
    "(47) 99999-9999",
    "(47) 1234-5678",
    "123",
  ])("recusa %j", (phone) => {
    expect(isPlausiblePhoneBR(phone)).toBe(false);
  });
});
