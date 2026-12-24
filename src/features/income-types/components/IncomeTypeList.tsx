import { connection } from "next/server";
import { listActiveIncomeTypes } from "../queries";

export async function IncomeTypeList() {
  await connection();
  const incomeTypes = await listActiveIncomeTypes();

  if (incomeTypes.length === 0) {
    return <p>Todavía no cargaste tipos de ingreso.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {incomeTypes.map((incomeType) => (
        <li key={incomeType.id} className="rounded border p-4">
          <p className="font-medium">{incomeType.title}</p>
          <p className="text-sm text-zinc-600">{incomeType.description}</p>
          <p className="text-sm">{incomeType.currency}</p>
        </li>
      ))}
    </ul>
  );
}
