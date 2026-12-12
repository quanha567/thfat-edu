import { type TAttemptResult } from "../types";
import { ExamCertificateSections } from "./exam-certificate-sections";
import { CertificateStat } from "./exam-certificate-stat";
import { type TCertificateModel } from "./exam-certificate.utils";

export type TExamCertificateScoreProps = {
  result: TAttemptResult;
  cert: TCertificateModel;
};

export function ExamCertificateScore({ result, cert }: TExamCertificateScoreProps) {
  const sections = result.sections ?? [];

  return (
    <div className="border-primary-200 bg-card/80 relative mx-auto mt-10 w-full max-w-3xl rounded-2xl border px-6 pt-8 pb-5 @3xl:mt-[3%]">
      <span className="bg-primary-600 text-primary-foreground absolute -top-4 left-1/2 inline-block -translate-x-1/2 rounded-full px-8 py-1.5 text-xs font-bold tracking-widest whitespace-nowrap uppercase">
        Điểm đạt được
      </span>

      <div className="flex flex-col items-center gap-5 @3xl:flex-row @3xl:gap-0">
        <div className="flex flex-col items-center gap-3 @3xl:min-w-2/5 @3xl:shrink-0 @3xl:pr-6">
          <p className="text-primary-900 flex items-baseline justify-center gap-2 text-5xl leading-none font-black tracking-tight whitespace-nowrap sm:text-6xl">
            {result.score}
            <span className="text-xl font-semibold text-neutral-500 sm:text-2xl">
              / {result.totalPoints}
            </span>
          </p>
          <CertificateStat label="Thời gian làm bài" value={cert.timeFormatted} />
        </div>

        <div className="border-primary-100 w-full min-w-0 border-t pt-4 @3xl:border-t-0 @3xl:border-l @3xl:pt-0 @3xl:pl-6">
          {sections.length > 0 ? (
            <ExamCertificateSections sections={sections} />
          ) : (
            <CertificateStat
              label="Số câu đã trả lời"
              value={`${result.totalAnswered} / ${result.totalSubItems}`}
            />
          )}
        </div>
      </div>
    </div>
  );
}
