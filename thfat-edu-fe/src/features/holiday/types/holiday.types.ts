export type THolidayThemeId =
  | "tet"
  | "reunification"
  | "national-day"
  | "teachers-day"
  | "exam-season"
  | "noel";

export type TActiveHoliday = {
  themeId: THolidayThemeId | null;
  greeting: string;
};

export type THolidaySchedule = {
  themeId: THolidayThemeId;
  startDate: string;
  endDate: string;
  greeting: string;
};

export type TUpdateHolidaySettingsInput = {
  enabled: boolean;
  schedules: THolidaySchedule[];
};

export type THolidaySettings = TUpdateHolidaySettingsInput & {
  updatedAt: string | null;
  updatedByName: string | null;
};
