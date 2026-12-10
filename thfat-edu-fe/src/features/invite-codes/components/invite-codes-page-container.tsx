"use client";

import { AdminPage } from "@/components/layout/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";

import { useInviteCodes } from "../hooks/use-invite-codes";
import { CreateInviteCodesDialog } from "./create-invite-codes-dialog";
import { InviteCodesTable } from "./invite-codes-table";

export function InviteCodesPageContainer() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const { data } = useInviteCodes({ limit: 1 });

  return (
    <AdminPage
      layout="fill"
      title="Mã mời"
      badge={
        <Badge variant="secondary" className="text-xs font-normal">
          {data?.total ?? 0} mã
        </Badge>
      }
      actions={
        <Button
          size="sm"
          onClick={() => setIsCreateOpen(true)}
          className="gap-1.5 text-xs font-semibold"
        >
          <Plus className="size-3.5" />
          <span>Tạo mã mời</span>
        </Button>
      }
    >
      <InviteCodesTable />
      <CreateInviteCodesDialog isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
    </AdminPage>
  );
}
