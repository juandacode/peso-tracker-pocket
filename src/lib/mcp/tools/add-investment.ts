import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "add_investment",
  title: "Registrar inversión USD",
  description: "Registra una compra o retiro de inversión en USD para el usuario autenticado.",
  inputSchema: {
    date: z.string().describe("Fecha de la operación en formato YYYY-MM-DD."),
    type: z.enum(["compra", "retiro"]).describe("Tipo de operación."),
    amountUSD: z.number().positive().describe("Monto en dólares."),
    dollarPrice: z.number().positive().describe("Precio del dólar en COP."),
    description: z.string().trim().default("").describe("Descripción opcional."),
    ticker: z.string().trim().optional().describe("Ticker del activo, ej. VOO."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: async ({ date, type, amountUSD, dollarPrice, description, ticker }, ctx) => {
    if (!ctx.isAuthenticated()) return { content: [{ type: "text", text: "No autenticado" }], isError: true };
    const { data, error } = await supabaseForUser(ctx)
      .from("transactions")
      .insert({
        user_id: ctx.getUserId(),
        fecha_operacion: date,
        tipo_operacion: type,
        monto_usd: amountUSD,
        precio_dolar_cop: dollarPrice,
        total_pesos_cop: amountUSD * dollarPrice,
        descripcion: description ?? "",
        ticker: ticker?.trim() ? ticker.trim().toUpperCase() : null,
      })
      .select()
      .single();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return { content: [{ type: "text", text: JSON.stringify(data) }], structuredContent: { transaction: data } };
  },
});