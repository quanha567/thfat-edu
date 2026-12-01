import { type TAttemptSectionResult } from "../types";

export type TExamCertificateSectionsProps = {
  sections: TAttemptSectionResult[];
};

// "Phần I: Câu hỏi đúng / sai" → "Phần I"
function shortSectionLabel(title: string): string {
  const [prefix] = title.split(":");

  return prefix.trim() || title;
}

export function ExamCertificateSections({ sections }: TExamCertificateSectionsProps) {
  return (
    <div className="w-full text-center">
      <p className="text-xs text-neutral-600">Số câu đúng theo từng phần</p>
      <div className="mt-3 grid auto-cols-fr grid-flow-col">
        {sections.map((section) => (
          <div key={section.sectionId} className="px-2">
            <p className="text-xs font-semibold text-neutral-600">
              {shortSectionLabel(section.title)}
            </p>
            <p className="mt-0.5 text-sm font-bold text-neutral-900 sm:text-base">
              {section.correctCount} / {section.totalSubItems}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
