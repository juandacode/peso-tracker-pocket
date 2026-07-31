import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listInvestments from "./tools/list-investments";
import addInvestment from "./tools/add-investment";
import listFinances from "./tools/list-finances";
import addFinanceRecord from "./tools/add-finance-record";
import listBankAccounts from "./tools/list-bank-accounts";
import netWorthSummary from "./tools/net-worth-summary";

const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "peso-tracker-pocket",
  title: "peso-tracker-pocket",
  version: "0.1.0",
  instructions:
    "Herramientas para peso-tracker-pocket, una app de finanzas personales en COP/USD. Usa net_worth_summary para un panorama general, list_bank_accounts para saldos, list_investments/add_investment para inversiones en USD y list_finance_records/add_finance_record para ingresos y gastos. Todos los datos pertenecen al usuario autenticado.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [
    netWorthSummary,
    listBankAccounts,
    listInvestments,
    addInvestment,
    listFinances,
    addFinanceRecord,
  ],
});