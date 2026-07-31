import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_bank_accounts",
  title: "Listar cuentas bancarias",
  description: "Lista las cuentas bancarias del usuario con su saldo actual, moneda y si es dinero por entregar.",
  inputSchema: {
    soloActivas: z.boolean().default(true).describe("Devolver solo cuentas activas."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ soloActivas }, ctx) => {
    if (!ctx.isAuthenticated()) return { content: [{ type: "text", text: "No autenticado" }], isError: true };
    let query = supabaseForUser(ctx)
      .from("bank_accounts")
      .select("id,nombre_banco,tipo_cuenta,moneda,saldo_actual,descripcion,activa,es_pasivo")
      .order("nombre_banco");
    if (soloActivas !== false) query = query.eq("activa", true);
    const { data, error } = await query;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return { content: [{ type: "text", text: JSON.stringify(data ?? []) }], structuredContent: { accounts: data ?? [] } };
  },
});