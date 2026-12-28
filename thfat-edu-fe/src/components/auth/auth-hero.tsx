import { BrandLogo } from "@/components/brand";
import { HolidayDecor } from "@/features/holiday/components/holiday-decor";
import { HolidayGreeting } from "@/features/holiday/components/holiday-greeting";

export function AuthHero() {
  return (
    <div className="bg-primary-950 relative hidden min-h-screen w-full flex-col justify-between overflow-hidden p-10 lg:flex lg:w-1/2 xl:p-14">
      {/* Background image & gradient overlay */}
      <div
        className="absolute inset-0 bg-cover bg-right bg-no-repeat"
        style={{
          backgroundImage: "url('/images/login-teacher-hero.jpg')",
        }}
      />
      <div className="from-primary-950 via-primary-950/80 absolute inset-0 bg-gradient-to-r via-40% to-transparent" />
      <div className="bg-primary-500/20 absolute -bottom-24 -left-24 size-96 rounded-full blur-3xl" />

      <HolidayDecor slot="auth" />

      {/* Top Header / Brand */}
      <div className="relative z-10">
        <BrandLogo size="lg" theme="dark" />
      </div>

      {/* Center Headline & Value Proposition */}
      <div className="relative z-10 my-auto py-12">
        <HolidayGreeting className="mb-4" />
        <h1 className="text-hero font-extrabold tracking-tight text-white">
          Học chắc bản chất
          <span data-holiday-text="accent" className="text-highlight mt-1 block">
            Vững vàng môn Hóa
          </span>
        </h1>
        <p
          data-holiday-text="body"
          className="text-body text-primary-100/90 mt-4 max-w-lg leading-relaxed"
        >
          Nền tảng thi thử trực tuyến mô phỏng sát đề thi V-SAT, hỗ trợ theo dõi tiến độ và chấm
          điểm tức thì.
        </p>
      </div>
    </div>
  );
}
