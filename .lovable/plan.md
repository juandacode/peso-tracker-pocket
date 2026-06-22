Implementar una nueva pestaña de resumen en el módulo de Inversiones USD que permita analizar por año y por ticker (activo) cuánto se ha invertido, cuánto COP se ha desembolsado y cuántas compras se realizaron.

## Qué se construirá

1. Nueva pestaña "Resumen por Activo" en `/inversiones` junto a Transacciones, Gráficos y Backup.
2. Componente `InvestmentTickerSummary.tsx` ubicado en `src/components/charts/` (cerca de los otros gráficos de inversiones).
3. El resumen mostrará:
   - Selector de año (dropdown o tabs con los años disponibles).
   - Para cada ticker del año seleccionado:
     - Total invertido en USD.
     - Total invertido en COP.
     - Número de compras.
     - Precio promedio ponderado del dólar (COP / USD).
   - Totales agregados del año seleccionado.
   - Gráfico de barras horizontal por ticker para el año seleccionado (reutilizando la lógica existente y adaptándola a cualquier año).
   - Mensaje cuando no haya compras con ticker en el año.

## Cómo se hará

- Reutilizar el hook `useTransactions` de `src/pages/Index.tsx` (el componente ya tiene acceso a `transactions`).
- No requerirá cambios en la base de datos porque el campo `ticker` ya existe.
- Agregar la nueva pestaña en el `Tabs` de `Index.tsx` y renderizar el componente nuevo.
- Usar los componentes de UI existentes: `Card`, `CardHeader`, `CardTitle`, `CardContent`, `Select`, `Badge`, `Table` (si hay tabla base) y `BarChart` de Recharts.
- Seguir el estilo visual actual: tarjetas con métricas, badges de tipo `outline` para tickers y colores semánticos (verde para compras).
- Formatear monedas con `es-CO` como en el resto del proyecto.

## Archivos a modificar/crear

- Crear: `src/components/charts/InvestmentTickerSummary.tsx`
- Editar: `src/pages/Index.tsx` (agregar pestaña y pasar `transactions`)
- No tocar base de datos ni tipos.

## Resultado esperado

El usuario podrá elegir un año y ver, para cada activo (ticker), cuánto invirtió en USD, cuánto COP gastó y cuántas compras hizo, con totales del año y un gráfico comparativo.