"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { createDefaultSections, createEmptyQuestion } from "../constants/exam-editor.constants";
import {
  type TExamStatus,
  type TQuizDetail,
  type TQuizQuestion,
  type TQuizSection,
} from "../types";
import { hasAnswerKeyChanged } from "../utils/answer-key";
import { embedLegacyImages } from "../utils/question-images";
import { validateExamSections } from "../utils/validate-exam";
import { useUpdateExam } from "./use-update-exam";

export type TExamEditorStateOptions = {
  /** Chỉ admin được đổi công tắc xem đáp án; giáo viên gửi trường này sẽ bị server từ chối. */
  canChangeAnswerReview: boolean;
};

export function useExamEditorState(initialExam: TQuizDetail, options: TExamEditorStateOptions) {
  const [title, setTitle] = useState(initialExam.title ?? "");
  const [description, setDescription] = useState(initialExam.description ?? "");
  const [durationMinutes, setDurationMinutes] = useState(initialExam.durationMinutes ?? 50);
  const [totalPoints, setTotalPoints] = useState(initialExam.totalPoints ?? "150.00");
  const [status, setStatus] = useState<TExamStatus>(initialExam.status ?? "draft");
  const [pdfUrl, setPdfUrl] = useState(initialExam.pdfUrl ?? "");
  const [allowAnswerReview, setAllowAnswerReview] = useState(
    initialExam.allowAnswerReview ?? false,
  );

  const [sections, setSections] = useState<TQuizSection[]>(() => {
    if (initialExam.sections && initialExam.sections.length > 0) {
      return embedLegacyImages(initialExam.sections);
    }

    return createDefaultSections();
  });

  // Snapshot cấu trúc ban đầu để chỉ gửi `sections` khi cấu trúc thực sự thay đổi
  // (backend từ chối đổi cấu trúc nếu đề đã có bài làm).
  const [savedSectionsJson, setSavedSectionsJson] = useState(() => JSON.stringify(sections));
  const [attemptInfo, setAttemptInfo] = useState(() => ({
    hasAttempts: initialExam.hasAttempts ?? false,
    submittedAttemptCount: initialExam.submittedAttemptCount ?? 0,
  }));
  const [isConfirmingRegrade, setIsConfirmingRegrade] = useState(false);

  const [isDirty, setIsDirty] = useState(false);
  const [errorKeys, setErrorKeys] = useState<Set<string>>(new Set());

  const updateMutation = useUpdateExam(initialExam.id);

  // Warn before leaving if dirty
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const markDirty = () => {
    if (!isDirty) setIsDirty(true);
  };

  const updateOverview = (field: string, value: unknown) => {
    markDirty();
    if (field === "title") setTitle(String(value));
    if (field === "description") setDescription(String(value));
    if (field === "durationMinutes") setDurationMinutes(Number(value));
    if (field === "totalPoints") setTotalPoints(String(value));
    if (field === "status") setStatus(value as TExamStatus);
    if (field === "pdfUrl") setPdfUrl(String(value));
    if (field === "allowAnswerReview") setAllowAnswerReview(Boolean(value));
  };

  const updateQuestion = (sIdx: number, qIdx: number, updated: TQuizQuestion) => {
    markDirty();
    setSections((prev) => {
      const next = [...prev];
      const targetSection = next[sIdx];
      if (!targetSection) return prev;
      const nextQuestions = [...targetSection.questions];
      nextQuestions[qIdx] = updated;
      next[sIdx] = { ...targetSection, questions: nextQuestions };

      return next;
    });
  };

  const addQuestion = (sIdx: number) => {
    markDirty();
    setSections((prev) => {
      const next = [...prev];
      const targetSection = next[sIdx];
      if (!targetSection) return prev;
      const newQ = createEmptyQuestion({
        sectionType: targetSection.sectionType,
        orderIndex: targetSection.questions.length,
      });
      next[sIdx] = { ...targetSection, questions: [...targetSection.questions, newQ] };

      return next;
    });
  };

  const moveQuestion = (sIdx: number, qIdx: number, direction: "up" | "down") => {
    markDirty();
    setSections((prev) => {
      const next = [...prev];
      const targetSection = next[sIdx];
      if (!targetSection) return prev;
      const questions = [...targetSection.questions];
      const targetIdx = direction === "up" ? qIdx - 1 : qIdx + 1;
      if (targetIdx < 0 || targetIdx >= questions.length) return prev;

      const current = questions[qIdx];
      const neighbor = questions[targetIdx];
      if (!current || !neighbor) return prev;

      questions[qIdx] = neighbor;
      questions[targetIdx] = current;
      next[sIdx] = { ...targetSection, questions };

      return next;
    });
  };

  const duplicateQuestion = (sIdx: number, qIdx: number) => {
    markDirty();
    setSections((prev) => {
      const next = [...prev];
      const targetSection = next[sIdx];
      if (!targetSection) return prev;
      const source = targetSection.questions[qIdx];
      if (!source) return prev;

      const copy = {
        ...JSON.parse(JSON.stringify(source)),
        id: undefined,
        orderIndex: targetSection.questions.length,
      };
      const questions = [...targetSection.questions];
      questions.splice(qIdx + 1, 0, copy);
      next[sIdx] = { ...targetSection, questions };

      return next;
    });
  };

  const deleteQuestion = (sIdx: number, qIdx: number) => {
    markDirty();
    setSections((prev) => {
      const next = [...prev];
      const targetSection = next[sIdx];
      if (!targetSection) return prev;
      const questions = targetSection.questions.filter((_, idx) => idx !== qIdx);
      next[sIdx] = { ...targetSection, questions };

      return next;
    });
  };

  const validate = (): boolean => {
    const errs = validateExamSections(sections);
    setErrorKeys(errs);

    if (errs.size > 0) {
      toast.error(`Có ${errs.size} câu hỏi còn thiếu nội dung hoặc đáp án.`);
      const firstKey = Array.from(errs)[0];
      if (firstKey) {
        const el = document.getElementById(`question-card-${firstKey}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      return false;
    }

    return true;
  };

  const save = async () => {
    const sentJson = JSON.stringify(sections);
    const sectionsChanged = sentJson !== savedSectionsJson;

    try {
      const saved = await updateMutation.mutateAsync({
        id: initialExam.id,
        title,
        description,
        durationMinutes,
        totalPoints,
        status,
        pdfUrl,
        ...(options.canChangeAnswerReview ? { allowAnswerReview } : {}),
        ...(sectionsChanged ? { sections } : {}),
      });

      // Đề chưa có bài làm được tạo lại câu hỏi với id mới, phải lấy id đó cho lần lưu sau.
      if (sectionsChanged) {
        const freshSections = embedLegacyImages(saved.sections);
        setSections((prev) => (JSON.stringify(prev) === sentJson ? freshSections : prev));
        setSavedSectionsJson(JSON.stringify(freshSections));
      }

      setAttemptInfo({
        hasAttempts: saved.hasAttempts ?? false,
        submittedAttemptCount: saved.submittedAttemptCount ?? 0,
      });
      setIsDirty(false);
      toast.success("Đã lưu đề thi thành công!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Có lỗi xảy ra khi lưu đề thi.");
    }
  };

  const handleSave = async () => {
    if (!validate()) return;

    const needsConfirm =
      attemptInfo.submittedAttemptCount > 0 &&
      hasAnswerKeyChanged(JSON.parse(savedSectionsJson) as TQuizSection[], sections);

    if (needsConfirm) {
      setIsConfirmingRegrade(true);

      return;
    }

    await save();
  };

  const confirmRegrade = async () => {
    setIsConfirmingRegrade(false);
    await save();
  };

  return {
    ...attemptInfo,
    isConfirmingRegrade,
    confirmRegrade,
    cancelRegrade: () => setIsConfirmingRegrade(false),
    state: {
      title,
      description,
      durationMinutes,
      totalPoints,
      status,
      pdfUrl,
      allowAnswerReview,
      sections,
      isDirty,
    },
    errorKeys,
    isSaving: updateMutation.isPending,
    updateOverview,
    updateQuestion,
    addQuestion,
    moveQuestion,
    duplicateQuestion,
    deleteQuestion,
    handleSave,
  };
}
