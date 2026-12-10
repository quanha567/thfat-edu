"use client";

import { AdminPage } from "@/components/layout/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FolderPlus } from "lucide-react";
import { useState } from "react";

import { useCategories } from "../hooks/use-categories";
import { CategoryListTable } from "./category-list-table";

export function CategoriesPageContainer() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const { data: categories = [] } = useCategories();

  return (
    <AdminPage
      layout="fill"
      title="Chuyên mục"
      badge={
        <Badge variant="secondary" className="text-xs font-normal">
          {categories.length} chuyên mục
        </Badge>
      }
      actions={
        <Button
          size="sm"
          onClick={() => setIsCreateOpen(true)}
          className="gap-1.5 text-xs font-semibold"
        >
          <FolderPlus className="size-3.5" />
          <span>Thêm chuyên mục</span>
        </Button>
      }
    >
      <CategoryListTable isCreateOpen={isCreateOpen} onCloseCreate={() => setIsCreateOpen(false)} />
    </AdminPage>
  );
}
