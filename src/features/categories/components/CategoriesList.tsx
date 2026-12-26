import { connection } from "next/server";
import { CategoryDot } from "@/components/ui/CategoryDot";
import { ListCard, ListRow } from "@/components/ui/ListCard";
import { listActiveCategories } from "../queries";
import { DeleteCategoryModal } from "./DeleteCategoryModal";
import { EditCategoryModal } from "./EditCategoryModal";

export async function CategoriesList() {
  await connection();
  const categories = await listActiveCategories();

  return (
    <ListCard>
      <ListRow className="flex items-center gap-2">
        <CategoryDot color="unassigned" />
        <span className="text-sm font-medium text-muted-foreground">
          Sin asignar
        </span>
      </ListRow>
      {categories.map((category) => (
        <ListRow
          key={category.id}
          divided
          className="flex items-center justify-between gap-4"
        >
          <div className="flex min-w-0 items-center gap-2">
            <CategoryDot color={category.color} />
            <span className="font-medium text-foreground">{category.name}</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <EditCategoryModal category={category} />
            <DeleteCategoryModal category={category} />
          </div>
        </ListRow>
      ))}
    </ListCard>
  );
}
