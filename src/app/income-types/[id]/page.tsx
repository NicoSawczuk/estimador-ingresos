import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Button } from "@/components/ui/Button";
import { CurrencyChip } from "@/components/ui/CurrencyChip";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListCard } from "@/components/ui/ListCard";
import { PageContainer } from "@/components/ui/PageContainer";
import { PageHeader } from "@/components/ui/PageHeader";
import { CreateIncomeModal } from "@/features/incomes/components/CreateIncomeModal";
import { listActiveCategories } from "@/features/categories/queries";
import { IncomeRow } from "@/features/incomes/components/IncomeRow";
import { formatAmount } from "@/features/incomes/format";
import { listActiveIncomesByTypeId } from "@/features/incomes/queries";
import { getActiveIncomeTypeById } from "@/features/income-types/queries";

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
  const categories = await listActiveCategories();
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
      <section className="flex flex-col gap-2">
        <div
          role="tablist"
          aria-label="Secciones del tipo de ingreso"
          className="flex items-center gap-1 border-b border-border"
        >
          <Button
            role="tab"
            id="incomes-tab"
            aria-selected="true"
            aria-controls="incomes-panel"
            variant="ghost"
            className="-mb-px rounded-b-none border-b-2 border-primary text-primary hover:bg-transparent hover:text-primary"
          >
            Ingresos
          </Button>
        </div>
        <div
          role="tabpanel"
          id="incomes-panel"
          aria-labelledby="incomes-tab"
          className="flex flex-col gap-2"
        >
          {incomes.length === 0 ? (
            <EmptyState
              title="Todavía no cargaste ingresos para este tipo."
              description="Usá «Cargar ingreso» para registrar el primero."
            />
          ) : (
            <ListCard>
              {incomes.map((income, index) => (
                <IncomeRow
                  key={income.id}
                  divided={index > 0}
                  income={income}
                  incomeTypeId={incomeType.id}
                  categories={categories}
                />
              ))}
            </ListCard>
          )}
        </div>
      </section>
    </PageContainer>
  );
}
