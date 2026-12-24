import { connection } from "next/server";
import { listActiveIncomeTypes } from "../queries";
import { DeleteIncomeTypeModal } from "./DeleteIncomeTypeModal";
import { EditIncomeTypeModal } from "./EditIncomeTypeModal";

export async function IncomeTypeList() {
  await connection();
  const incomeTypes = await listActiveIncomeTypes();

  if (incomeTypes.length === 0) {
    return <p>Todavía no cargaste tipos de ingreso.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {incomeTypes.map((incomeType) => (
        <li
          key={incomeType.id}
          className="flex items-start justify-between gap-4 rounded border p-4"
        >
          <div>
            <p className="font-medium">{incomeType.title}</p>
            <p className="text-sm text-zinc-600">{incomeType.description}</p>
            <p className="text-sm">{incomeType.currency}</p>
          </div>
          <div className="flex gap-2">
            <EditIncomeTypeModal incomeType={incomeType} />
            <DeleteIncomeTypeModal incomeType={incomeType} />
          </div>
        </li>
      ))}
    </ul>
  );
}
