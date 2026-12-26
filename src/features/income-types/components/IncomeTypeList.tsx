import { connection } from "next/server";
import Link from "next/link";
import { CurrencyChip } from "@/components/ui/CurrencyChip";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListCard, ListRow } from "@/components/ui/ListCard";
import { listActiveIncomeTypes } from "../queries";
import { DeleteIncomeTypeModal } from "./DeleteIncomeTypeModal";
import { EditIncomeTypeModal } from "./EditIncomeTypeModal";

export async function IncomeTypeList() {
  await connection();
  const incomeTypes = await listActiveIncomeTypes();

  if (incomeTypes.length === 0) {
    return (
      <EmptyState
        title="Todavía no cargaste tipos de ingreso."
        description="Usá «Cargar tipo» para crear el primero."
      />
    );
  }

  return (
    <ListCard>
      {incomeTypes.map((incomeType, index) => (
        <ListRow
          key={incomeType.id}
          divided={index > 0}
          className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/income-types/${incomeType.id}`}
                className="font-medium text-foreground hover:text-primary"
              >
                {incomeType.title}
              </Link>
              <CurrencyChip currency={incomeType.currency} />
            </div>
            {incomeType.description && (
              <p className="text-sm text-muted-foreground">
                {incomeType.description}
              </p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2 self-start sm:self-auto">
            <EditIncomeTypeModal incomeType={incomeType} />
            <DeleteIncomeTypeModal incomeType={incomeType} />
          </div>
        </ListRow>
      ))}
    </ListCard>
  );
}
