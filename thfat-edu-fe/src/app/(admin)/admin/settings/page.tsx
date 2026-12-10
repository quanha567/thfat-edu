import { AdminPage } from "@/components/layout/admin";
import { SettingsTabs } from "@/features/settings";

export const metadata = {
  title: "Cấu hình | ThFat Edu Admin",
  description: "Quy chế khảo thí và thông tin site",
};

export default function AdminSettingsPage() {
  return (
    <AdminPage title="Cấu hình" description="Quy chế khảo thí và thông tin site" maxWidth="narrow">
      <SettingsTabs />
    </AdminPage>
  );
}
