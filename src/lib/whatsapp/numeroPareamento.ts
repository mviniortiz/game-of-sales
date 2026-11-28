// Formas do número para pedir o código de pareamento (conectar sem QR).
//
// O WhatsApp guarda muitos celulares brasileiros SEM o nono dígito,
// sobretudo de DDD 31 para cima (Norte, Nordeste, Sul, Centro-Oeste e parte de
// MG). O código de 8 letras é pedido para um número exato: se o pedido sai com
// o 9 e a conta está guardada sem ele, o código aparece na tela mas o celular
// não aceita, e a conexão fica esperando para sempre.
//
// Por isso a tela pede primeiro na forma mais provável e oferece a outra num
// link. Celular de DDD 11 a 28 começa com o 9; DDD 31 ou mais começa sem.
// Telefone fixo e número estrangeiro saem como vieram.

/** Só os dígitos do número local (DDD + número), sem o 55. */
function local(raw: string): string {
    const d = String(raw ?? "").replace(/\D/g, "");
    return d.startsWith("55") && (d.length === 12 || d.length === 13) ? d.slice(2) : d;
}

/** Celular BR com o nono dígito: DDD + 9 + 8 dígitos. */
function temNono(l: string): boolean {
    return l.length === 11 && l[2] === "9";
}

/** Celular BR sem o nono dígito: DDD + 8 dígitos começando em 6 a 9. */
function semNono(l: string): boolean {
    return l.length === 10 && /[6-9]/.test(l[2]);
}

/**
 * Formas a tentar, na ordem, como DDD + número (sem o 55). A primeira é a que a
 * tela pede sozinha; a segunda, se existir, vai no link "Tentar sem o 9".
 */
export function formasDoNumero(raw: string): string[] {
    const l = local(raw);
    if (!l) return [];
    const ddd = Number(l.slice(0, 2));
    if (temNono(l)) {
        const sem = l.slice(0, 2) + l.slice(3);
        return ddd >= 31 ? [sem, l] : [l, sem];
    }
    if (semNono(l)) {
        const com = `${l.slice(0, 2)}9${l.slice(2)}`;
        return ddd >= 31 ? [l, com] : [com, l];
    }
    return [l];
}

/** A outra forma do número já usado, ou null quando não há outra. */
export function outraForma(usado: string): string | null {
    const formas = formasDoNumero(usado);
    const atual = local(usado);
    return formas.find((f) => f !== atual) ?? null;
}

/** "91 8765-4321" para mostrar na tela qual número recebeu o código. */
export function numeroNaTela(raw: string): string {
    const l = local(raw);
    if (l.length === 11) return `${l.slice(0, 2)} ${l.slice(2, 7)}-${l.slice(7)}`;
    if (l.length === 10) return `${l.slice(0, 2)} ${l.slice(2, 6)}-${l.slice(6)}`;
    return l;
}
