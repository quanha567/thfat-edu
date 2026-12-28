import { Elysia, type ElysiaConfig } from "elysia";

import { corsPlugin } from "./config/cors";
import { scalarDocsPlugin } from "./config/docs";
import { cacheControlPlugin } from "./middlewares/cache-control";
import { errorHandlerPlugin } from "./middlewares/error-handler";
import { rateLimitPlugin } from "./middlewares/rate-limit";
import { requestLoggerPlugin } from "./middlewares/request-logger";
import { analyticsRoutes } from "./modules/analytics";
import { articlesRoutes } from "./modules/articles";
import { attemptReviewRoutes, attemptsRoutes, certificateRoutes } from "./modules/attempts";
import { authRoutes } from "./modules/auth";
import { classesRoutes, classScheduleRoutes, scheduleRoutes } from "./modules/classes";
import { healthRoutes } from "./modules/health/health.routes";
import { inviteCodesRoutes, registerRoutes } from "./modules/invite-codes";
import { leaderboardRoutes } from "./modules/leaderboard";
import { progressRoutes } from "./modules/progress";
import { quizzesRoutes } from "./modules/quizzes";
import { holidayThemeRoutes, settingsRoutes, siteInfoRoutes } from "./modules/settings";
import { studentsRoutes } from "./modules/students";
import { uploadRoutes } from "./modules/upload";
import { usersRoutes } from "./modules/users";

export type TCreateAppOptions = {
  config?: ElysiaConfig<"">;
  /** Trang tài liệu Scalar/OpenAPI. Tắt trên Workers để giảm bundle. */
  docs?: boolean;
};

export function createApp({ config, docs = true }: TCreateAppOptions = {}) {
  return new Elysia(config)
    .use(requestLoggerPlugin)
    .use(corsPlugin)
    .use(rateLimitPlugin())
    .use(cacheControlPlugin())
    .use(errorHandlerPlugin)
    .use(docs ? scalarDocsPlugin() : new Elysia({ name: "app:docs-disabled" }))
    .get("/", () => "Hello Elysia")
    .use(healthRoutes)
    .use(authRoutes)
    .use(quizzesRoutes)
    .use(attemptsRoutes)
    .use(attemptReviewRoutes)
    .use(certificateRoutes)
    .use(usersRoutes)
    .use(studentsRoutes)
    .use(classesRoutes)
    .use(classScheduleRoutes)
    .use(scheduleRoutes)
    .use(inviteCodesRoutes)
    .use(registerRoutes)
    .use(settingsRoutes)
    .use(siteInfoRoutes)
    .use(holidayThemeRoutes)
    .use(articlesRoutes)
    .use(leaderboardRoutes)
    .use(progressRoutes)
    .use(analyticsRoutes)
    .use(uploadRoutes)
    .group("/api", (group) =>
      group
        .use(healthRoutes)
        .use(authRoutes)
        .use(quizzesRoutes)
        .use(attemptsRoutes)
        .use(attemptReviewRoutes)
        .use(certificateRoutes)
        .use(usersRoutes)
        .use(studentsRoutes)
        .use(classesRoutes)
        .use(classScheduleRoutes)
        .use(scheduleRoutes)
        .use(inviteCodesRoutes)
        .use(registerRoutes)
        .use(settingsRoutes)
        .use(siteInfoRoutes)
        .use(holidayThemeRoutes)
        .use(articlesRoutes)
        .use(leaderboardRoutes)
        .use(progressRoutes)
        .use(analyticsRoutes)
        .use(uploadRoutes),
    );
}

export type App = ReturnType<typeof createApp>;
