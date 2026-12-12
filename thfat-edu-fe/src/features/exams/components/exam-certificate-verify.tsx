import { ShieldCheck } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

export type TExamCertificateVerifyProps = {
  certCode: string;
  verifyUrl: string;
};

// Bốn góc "khung ngắm" quanh mã QR, gợi ý người xem đưa máy ảnh vào quét.
const CORNER_CLASSES = [
  "top-0 left-0 rounded-tl-lg border-t-2 border-l-2",
  "top-0 right-0 rounded-tr-lg border-t-2 border-r-2",
  "bottom-0 left-0 rounded-bl-lg border-b-2 border-l-2",
  "right-0 bottom-0 rounded-br-lg border-r-2 border-b-2",
];

export function ExamCertificateVerify({ certCode, verifyUrl }: TExamCertificateVerifyProps) {
  return (
    <div className="flex items-center gap-4">
      <div className="relative shrink-0 p-2">
        {CORNER_CLASSES.map((corner) => (
          <span
            key={corner}
            className={`border-primary-600 absolute h-4 w-4 ${corner}`}
            aria-hidden="true"
          />
        ))}
        <QRCodeSVG
          value={verifyUrl}
          size={80}
          level="M"
          fgColor="currentColor"
          className="text-primary-900 h-20 w-20"
          title="Quét để xác thực phiếu điểm"
        />
      </div>

      <div className="whitespace-nowrap">
        <p className="text-primary-700 flex items-center gap-1.5 text-xs font-bold tracking-widest uppercase">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Xác thực điện tử
        </p>
        <p className="bg-primary-50 text-primary-900 mt-1.5 inline-block rounded-md px-2.5 py-1 font-mono text-base font-bold tracking-wider">
          {certCode}
        </p>
        <p className="text-muted-foreground mt-1.5 text-xs">Quét mã QR để kiểm tra phiếu điểm</p>
      </div>
    </div>
  );
}
