import { Suspense } from "react";
import { PageContainer } from "@/components/ui/PageContainer";
import { PageHeader } from "@/components/ui/PageHeader";
import { CategoriesList } from "@/features/categories/components/CategoriesList";
import { CreateCategoryModal } from "@/features/categories/components/CreateCategoryModal";

export default function CategoriesPage() {
  return (
    <PageContainer>
      <PageHeader title="Categorías" action={<CreateCategoryModal />} />

      <Suspense
        fallback={
          <p className="text-sm text-muted-foreground">
            Cargando categorías...
          </p>
        }
      >
        <CategoriesList />
      </Suspense>
    </PageContainer>
  );
}
