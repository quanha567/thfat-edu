"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HolidaySettingsForm } from "@/features/holiday/components/holiday-settings-form";
import { parseAsStringLiteral, useQueryState } from "nuqs";

import { ExamSettingsForm } from "./exam-settings-form";
import { SiteInfoForm } from "./site-info-form";

const SETTINGS_TABS = ["exam", "site", "holiday"] as const;

export function SettingsTabs() {
  const [tab, setTab] = useQueryState(
    "tab",
    parseAsStringLiteral(SETTINGS_TABS).withDefault("exam"),
  );

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => setTab(SETTINGS_TABS.find((item) => item === value) ?? "exam")}
      className="gap-6"
    >
      <TabsList variant="line">
        <TabsTrigger value="exam">Quy chế khảo thí</TabsTrigger>
        <TabsTrigger value="site">Thông tin site</TabsTrigger>
        <TabsTrigger value="holiday">Chủ đề lễ hội</TabsTrigger>
      </TabsList>
      <TabsContent value="exam">
        <ExamSettingsForm />
      </TabsContent>
      <TabsContent value="site">
        <SiteInfoForm />
      </TabsContent>
      <TabsContent value="holiday">
        <HolidaySettingsForm />
      </TabsContent>
    </Tabs>
  );
}
