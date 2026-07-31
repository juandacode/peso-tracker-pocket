import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_investments",
  title: "Listar inversiones USD",
  description:
    "Lista las transacciones de inversión en USD (compras y retiros) del usuario, opcionalmente filtradas por año o ticker.",
  inputSchema: {
    year: z.number().int().min(1990).max(2100).optional().describe("Filtrar por año (ej. 2026)."),
    ticker: z.string().trim().optional().describe("Filtrar por ticker, ej. VOO."),
    limit: z.number().int().min(1).max(200).default(50).describe("Máximo de filas a devolver."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ year, ticker, limit }, ctx) => {
    if (!ctx.isAuthenticated()) return { content: [{ type: "text", text: "No autenticado" }], isError: true };
    let query = supabaseForUser(ctx)
      .from("transactions")
      .select("id,fecha_operacion,descripcion,tipo_operacion,monto_usd,precio_dolar_cop,total_pesos_cop,ticker")
      .order("fecha_operacion", { ascending: false })
      .limit(limit ?? 50);
    if (year) query = query.gte("fecha_operacion", `${year}-01-01`).lte("fecha_operacion", `${year}-12-31`);
    if (ticker) query = query.eq("ticker", ticker.toUpperCase());
    const { data, error } = await query;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data ?? []) }],
      structuredContent: { transactions: data ?? [] },
    };
  },
});