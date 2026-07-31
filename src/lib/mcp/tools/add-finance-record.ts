import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "add_finance_record",
  title: "Registrar ingreso o gasto",
  description: "Crea un registro de finanzas personales (ingreso, gasto o ingreso pasivo) en COP.",
  inputSchema: {
    fecha: z.string().describe("Fecha en formato YYYY-MM-DD."),
    tipo: z.enum(["ingreso", "gasto"]).describe("Tipo de registro."),
    categoria: z.string().trim().min(1).describe("Categoría, ej. Salario, Vivienda."),
    monto: z.number().positive().describe("Monto en COP."),
    descripcion: z.string().trim().default("").describe("Descripción opcional."),
    esIngresoPasivo: z.boolean().default(false).describe("Marca el ingreso como pasivo."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: async ({ fecha, tipo, categoria, monto, descripcion, esIngresoPasivo }, ctx) => {
    if (!ctx.isAuthenticated()) return { content: [{ type: "text", text: "No autenticado" }], isError: true };
    const { data, error } = await supabaseForUser(ctx)
      .from("income_expenses")
      .insert({
        user_id: ctx.getUserId(),
        fecha,
        tipo,
        categoria,
        monto,
        descripcion: descripcion ?? "",
        es_ingreso_pasivo: tipo === "ingreso" ? Boolean(esIngresoPasivo) : false,
      })
      .select()
      .single();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return { content: [{ type: "text", text: JSON.stringify(data) }], structuredContent: { record: data } };
  },
});