import { Suspense } from "react";
import { PageContainer } from "@/components/ui/PageContainer";
import { PageHeader } from "@/components/ui/PageHeader";
import { CreateIncomeTypeModal } from "@/features/income-types/components/CreateIncomeTypeModal";
import { IncomeTypeList } from "@/features/income-types/components/IncomeTypeList";

export default function HomePage() {
  return (
    <PageContainer>
      <PageHeader
        title="Tipos de ingreso"
        action={<CreateIncomeTypeModal />}
      />

      <Suspense
        fallback={
          <p className="text-sm text-muted-foreground">
            Cargando tipos de ingreso...
          </p>
        }
      >
        <IncomeTypeList />
      </Suspense>
    </PageContainer>
  );
}
