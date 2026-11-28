// Cadastro de DDD 91 ficou esperando o código no celular: o código
// era pedido para o número com o nono dígito, e a conta no WhatsApp está sem.
// A tela agora pede primeiro sem o 9 em DDD 31 para cima e oferece a outra forma.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const invoke = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
    supabase: {
        functions: { invoke: (...a: unknown[]) => invoke(...a) },
        from: () => ({
            select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: { phone: "5591987654321" } }) }) }),
        }),
    },
}));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ companyId: "c1" }) }));
vi.mock("@/contexts/TenantContext", () => ({ useTenant: () => ({ activeCompanyId: null }) }));
vi.mock("@/components/inbox/ConectarDemo", () => ({ default: () => null }));
vi.mock("@/components/eva/EvaBot", () => ({ EvaBot: () => null }));
vi.mock("@/lib/appAnalytics", () => ({ APP_EVENTS: {}, trackApp: () => {} }));

import { WhatsAppConnectModal } from "@/components/inbox/WhatsAppConnectModal";

const numerosPedidos = () =>
    invoke.mock.calls
        .map(([, opts]) => (opts as { body: { action: string; number?: string } }).body)
        .filter((b) => b.action === "connect")
        .map((b) => b.number);

describe("código no celular com o nono dígito", () => {
    beforeEach(() => {
        invoke.mockReset();
        invoke.mockImplementation((_fn: string, opts: { body: { action: string; number?: string } }) => {
            if (opts.body.action === "connect") return Promise.resolve({ data: { connected: false, pairingCode: "ABCD-EFGH" }, error: null });
            return Promise.resolve({ data: { connected: false }, error: null });
        });
    });

    it("pede o código sem o 9 para DDD 91 e oferece gerar com o 9", async () => {
        render(<WhatsAppConnectModal open onClose={() => {}} />);
        await screen.findByText("ABCD-EFGH");
        expect(numerosPedidos()).toEqual(["9187654321"]);
        expect(screen.getByText("Para o número 91 8765-4321")).toBeTruthy();

        fireEvent.click(screen.getByRole("button", { name: "O celular não aceitou? Gerar para 91 98765-4321" }));
        await waitFor(() => expect(numerosPedidos()).toEqual(["9187654321", "91987654321"]));
        await screen.findByText("Para o número 91 98765-4321");
        // A troca limpa a tentativa anterior antes de pedir o código novo.
        expect(invoke.mock.calls.some(([, o]) => (o as { body: { action: string } }).body.action === "logout")).toBe(true);
        expect(screen.getByRole("button", { name: "O celular não aceitou? Gerar para 91 8765-4321" })).toBeTruthy();
    });
});
