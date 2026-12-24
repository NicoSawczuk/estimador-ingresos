import { Suspense } from "react";
import { CreateIncomeTypeModal } from "@/features/income-types/components/CreateIncomeTypeModal";
import { IncomeTypeList } from "@/features/income-types/components/IncomeTypeList";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold">Tipos de ingreso</h1>

      <CreateIncomeTypeModal />

      <Suspense fallback={<p>Cargando tipos de ingreso...</p>}>
        <IncomeTypeList />
      </Suspense>
    </main>
  );
}
