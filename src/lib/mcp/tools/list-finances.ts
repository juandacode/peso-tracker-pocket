import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_finance_records",
  title: "Listar ingresos y gastos",
  description: "Lista los registros de finanzas personales (ingresos, gastos, ingresos pasivos) del usuario.",
  inputSchema: {
    tipo: z.enum(["ingreso", "gasto", "inversion"]).optional().describe("Filtrar por tipo de registro."),
    year: z.number().int().min(1990).max(2100).optional().describe("Filtrar por año."),
    month: z.number().int().min(1).max(12).optional().describe("Filtrar por mes (requiere year)."),
    limit: z.number().int().min(1).max(200).default(50).describe("Máximo de filas."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ tipo, year, month, limit }, ctx) => {
    if (!ctx.isAuthenticated()) return { content: [{ type: "text", text: "No autenticado" }], isError: true };
    let query = supabaseForUser(ctx)
      .from("income_expenses")
      .select("id,fecha,tipo,categoria,descripcion,monto,es_ingreso_pasivo")
      .order("fecha", { ascending: false })
      .limit(limit ?? 50);
    if (tipo) query = query.eq("tipo", tipo);
    if (year) {
      const from = month ? `${year}-${String(month).padStart(2, "0")}-01` : `${year}-01-01`;
      const to = month
        ? new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10)
        : `${year}-12-31`;
      query = query.gte("fecha", from).lte("fecha", to);
    }
    const { data, error } = await query;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return { content: [{ type: "text", text: JSON.stringify(data ?? []) }], structuredContent: { records: data ?? [] } };
  },
});