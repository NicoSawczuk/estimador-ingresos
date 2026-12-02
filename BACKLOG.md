# Backlog — Estimador de Ingresos

## Context

Estimador de ingresos para uso personal: cargo tipos de ingreso e ingresos puntuales (monto, fecha, frecuencia), los reparto entre categorías de distribución generales (por monto o porcentaje) y trackeo a qué categoría se fue cada cosa.

Expensive decisions: recurrencia individual (carga manual), multimoneda USD/ARS sin conversión (moneda fija por tipo de ingreso, los ingresos la heredan), reparto por monto o porcentaje con saldo residual en "Sin asignar", períodos calendario (mes/semana) con la fecha del ingreso como referencia.

## Backlog

- [x] 1. Definir el stack del proyecto. *(Next.js 16 + MongoDB 8 + Docker — ya elegido, pendiente de cerrar la historia)*
- [ ] 2. Como usuario, quiero crear tipos de ingreso (título, descripción, moneda USD/ARS) y cargar ingresos con monto, fecha y frecuencia mensual/semanal para verlos listados, pudiendo editar título/descripción y borrar tipos e ingresos. Requires: #1
- [ ] 3. Como usuario, quiero administrar categorías de distribución (crear, editar, borrar; "Sin asignar" preexistente) para tenerlas listas para repartir.
- [ ] 4. Como usuario, quiero repartir un ingreso entre categorías por monto para ver cuánto queda sin asignar. Requires: #2, #3
- [ ] 5. Como usuario, quiero repartir un ingreso entre categorías por porcentaje para no calcular montos a mano. Requires: #4
- [ ] 6. Como usuario, quiero ver por categoría cuánto se le asignó filtrando por mes o por semana para trackear mis ingresos. Requires: #4
