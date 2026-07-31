import { defineTool } from "@lovable.dev/mcp-js";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "net_worth_summary",
  title: "Resumen de patrimonio",
  description:
    "Calcula un resumen del patrimonio: saldos bancarios por moneda (excluyendo dinero por entregar), total invertido en USD y balance de finanzas personales.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_input, ctx) => {
    if (!ctx.isAuthenticated()) return { content: [{ type: "text", text: "No autenticado" }], isError: true };
    const supabase = supabaseForUser(ctx);
    const [accounts, investments, finances] = await Promise.all([
      supabase.from("bank_accounts").select("nombre_banco,moneda,saldo_actual,activa,es_pasivo"),
      supabase.from("transactions").select("tipo_operacion,monto_usd,total_pesos_cop"),
      supabase.from("income_expenses").select("tipo,monto,es_ingreso_pasivo"),
    ]);
    const err = accounts.error ?? investments.error ?? finances.error;
    if (err) return { content: [{ type: "text", text: err.message }], isError: true };

    const activeAccounts = (accounts.data ?? []).filter((a) => a.activa && !a.es_pasivo);
    const bancosCOP = activeAccounts.filter((a) => a.moneda === "COP").reduce((s, a) => s + Number(a.saldo_actual || 0), 0);
    const bancosUSD = activeAccounts.filter((a) => a.moneda === "USD").reduce((s, a) => s + Number(a.saldo_actual || 0), 0);
    const porEntregar = (accounts.data ?? [])
      .filter((a) => a.activa && a.es_pasivo)
      .reduce((s, a) => s + Number(a.saldo_actual || 0), 0);

    const tx = investments.data ?? [];
    const invertidoUSD = tx.reduce(
      (s, t) => s + (t.tipo_operacion === "compra" ? Number(t.monto_usd || 0) : -Number(t.monto_usd || 0)),
      0,
    );
    const invertidoCOP = tx.reduce(
      (s, t) => s + (t.tipo_operacion === "compra" ? Number(t.total_pesos_cop || 0) : -Number(t.total_pesos_cop || 0)),
      0,
    );

    const fin = finances.data ?? [];
    const ingresos = fin.filter((r) => r.tipo === "ingreso").reduce((s, r) => s + Number(r.monto || 0), 0);
    const gastos = fin.filter((r) => r.tipo === "gasto").reduce((s, r) => s + Number(r.monto || 0), 0);
    const ingresosPasivos = fin
      .filter((r) => r.tipo === "ingreso" && r.es_ingreso_pasivo)
      .reduce((s, r) => s + Number(r.monto || 0), 0);

    const summary = {
      bancosCOP,
      bancosUSD,
      porEntregarCOP: porEntregar,
      invertidoUSD,
      invertidoCOP,
      ingresos,
      gastos,
      ingresosPasivos,
      balanceFinanzas: ingresos - gastos,
    };
    return { content: [{ type: "text", text: JSON.stringify(summary) }], structuredContent: summary };
  },
});