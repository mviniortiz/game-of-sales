import { describe, expect, it } from "vitest";
import { formasDoNumero, numeroNaTela, outraForma } from "./numeroPareamento";

describe("número do código de pareamento", () => {
    it("DDD 31 ou mais pede primeiro sem o 9", () => {
        expect(formasDoNumero("5591987654321")).toEqual(["9187654321", "91987654321"]);
        expect(formasDoNumero("(48) 99169-6887")).toEqual(["4891696887", "48991696887"]);
    });

    it("DDD 11 a 28 pede primeiro com o 9", () => {
        expect(formasDoNumero("11 99876-5432")).toEqual(["11998765432", "1198765432"]);
        expect(formasDoNumero("2198765432")).toEqual(["21998765432", "2198765432"]);
    });

    it("número já sem o 9 em DDD alto continua sem, com o 9 como segunda opção", () => {
        expect(formasDoNumero("9187654321")).toEqual(["9187654321", "91987654321"]);
    });

    it("fixo e estrangeiro saem como vieram", () => {
        expect(formasDoNumero("4833334444")).toEqual(["4833334444"]);
        expect(formasDoNumero("+1 415 555 0100")).toEqual(["14155550100"]);
        expect(formasDoNumero("")).toEqual([]);
    });

    it("acha a outra forma do número usado", () => {
        expect(outraForma("9187654321")).toBe("91987654321");
        expect(outraForma("91987654321")).toBe("9187654321");
        expect(outraForma("4833334444")).toBeNull();
    });

    it("mostra o número na tela", () => {
        expect(numeroNaTela("9187654321")).toBe("91 8765-4321");
        expect(numeroNaTela("5591987654321")).toBe("91 98765-4321");
    });
});
