import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CurrencyChip } from "@/components/ui/CurrencyChip";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListCard, ListRow } from "@/components/ui/ListCard";
import { PageContainer } from "@/components/ui/PageContainer";
import { PageHeader } from "@/components/ui/PageHeader";
import { CreateIncomeModal } from "@/features/incomes/components/CreateIncomeModal";
import { DeleteIncomeModal } from "@/features/incomes/components/DeleteIncomeModal";
import { EditIncomeModal } from "@/features/incomes/components/EditIncomeModal";
import { listActiveIncomesByTypeId } from "@/features/incomes/queries";
import type { Income } from "@/features/incomes/types";
import { getActiveIncomeTypeById } from "@/features/income-types/queries";

const frequencyLabel: Record<Income["frequency"], string> = {
  monthly: "Mensual",
  weekly: "Semanal",
  daily: "Diaria",
  variable: "Variable",
};

function formatAmount(amount: number, currency: Income["currency"]) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency,
    currencyDisplay: "code",
  })
    .format(amount)
    .replace(/\u00a0/g, " ");
}

export default function IncomeTypePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <PageContainer>
          <p className="text-sm text-muted-foreground">Cargando...</p>
        </PageContainer>
      }
    >
      <IncomeTypeContent params={params} />
    </Suspense>
  );
}

async function IncomeTypeContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const incomeType = await getActiveIncomeTypeById(id);

  if (!incomeType) {
    notFound();
  }
  const incomes = await listActiveIncomesByTypeId(id);
  const total = incomes.reduce((sum, income) => sum + income.amount, 0);

  return (
    <PageContainer>
      <PageHeader
        title={incomeType.title}
        action={
          <div className="flex items-center gap-3">
            <CurrencyChip currency={incomeType.currency} />
            <CreateIncomeModal incomeTypeId={incomeType.id} />
          </div>
        }
      />
      <Card className="p-4">
        <p className="text-sm text-muted-foreground">Total acumulado</p>
        <p className="font-mono text-2xl font-semibold tabular-nums">
          {formatAmount(total, incomeType.currency)}
        </p>
      </Card>
      <section aria-labelledby="incomes-heading" className="flex flex-col gap-2">
        <h2
          id="incomes-heading"
          className="text-sm font-medium text-muted-foreground"
        >
          Ingresos
        </h2>
        {incomes.length === 0 ? (
          <EmptyState
            title="Todavía no cargaste ingresos para este tipo."
            description="Usá «Cargar ingreso» para registrar el primero."
          />
        ) : (
          <ListCard>
            {incomes.map((income, index) => (
              <ListRow
                key={income.id}
                divided={index > 0}
                className="flex flex-wrap items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="font-mono text-sm font-medium tabular-nums">
                    {formatAmount(income.amount, income.currency)}
                  </p>
                  {income.note && (
                    <p className="truncate text-sm text-muted-foreground">
                      {income.note}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{income.date.split("-").reverse().join("/")}</span>
                    <span aria-hidden="true">·</span>
                    <span>{frequencyLabel[income.frequency]}</span>
                  </div>
                  <EditIncomeModal
                    income={income}
                    incomeTypeId={incomeType.id}
                  />
                  <DeleteIncomeModal
                    income={income}
                    incomeTypeId={incomeType.id}
                  />
                </div>
              </ListRow>
            ))}
          </ListCard>
        )}
      </section>
    </PageContainer>
  );
}
