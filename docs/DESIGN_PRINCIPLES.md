# ThFat Edu — Nguyên tắc thiết kế

Tài liệu này là chuẩn thiết kế giao diện cho toàn app. Quyết định khó đổi nằm ở ADR (`docs/adr/0008`, `0009`); thuật ngữ nằm ở `GLOSSARY.md`; quy tắc cho agent nằm ở `.claude/rules/frontend.md`.

Áp dụng cho toàn app, triển khai trang chủ trước, rồi đến các trang còn lại.

## 1. Hướng thiết kế

**Một câu:** sáng, rõ, tập trung. Giao diện của một cổng thi thử nghiêm túc mà vẫn thân thiện với học sinh lớp 12.

| Nguyên tắc                      | Nghĩa là                                                                                                                                                 |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Học sinh trước**              | Student là người dùng chính. Mọi quyết định bố cục ưu tiên người đã đăng nhập đang muốn vào thi. Guest chỉ cần hiểu sản phẩm và biết cách xin tài khoản. |
| **Một việc chính mỗi màn hình** | Mỗi khối có một hành động chính. Không đặt hai nút cùng cấp trỏ về một nơi.                                                                              |
| **Chỉ nói điều có thật**        | Không hứa tính năng chưa chạy. Tính năng chưa có phải gắn nhãn "Sắp ra mắt". Không bịa số liệu.                                                          |
| **Nhẹ**                         | Ít ảnh, ảnh nhỏ, không thư viện nặng cho hiệu ứng trang trí. Hiệu năng là một phần của thiết kế.                                                         |
| **Phòng thi yên tĩnh**          | Phòng thi không có hiệu ứng trang trí và không có yếu tố gây phân tâm.                                                                                   |
| **Riêng tư mặc định**           | Nội dung công khai chỉ hiện thông tin tối thiểu về học sinh (xem `GLOSSARY.md`, Bảng vinh danh).                                                         |

Chỉ có giao diện sáng. Không hỗ trợ theme tối (ADR 0008). Token viết theo lớp semantic để có thể thêm sau mà không sửa component.

## 2. Màu

Nguồn sự thật là token trong `globals.css`. Quy tắc dùng:

| Vai trò                            | Token                                 | Ghi chú                                                                                                          |
| ---------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Nút chính, link, focus             | `--primary` = `primary-600`           | `oklch(0.52 0.23 260)` ≈ `#005AE9`. Tương phản với chữ trắng 5,75:1 (đo ngày thiết kế).                          |
| Hover, nhấn mạnh, chữ tiêu đề xanh | `primary-700` trở lên                 | `primary-700` đạt 9,5:1 với chữ trắng.                                                                           |
| Mảng nền nhạt                      | `primary-50…200`                      | Chroma thấp để dùng cho diện tích lớn.                                                                           |
| Bề mặt đậm cố định                 | `surface-dark*`                       | Chỉ dùng cho hero đăng nhập và khối CTA cuối trang. Logo màu chỉ đặt trên Logo-safe Surface (ADR 0003 mục logo). |
| Thành tích, xếp hạng               | `gold-*`                              | Làm chữ trên nền sáng phải từ `gold-700`. Không dùng cho nút chính hay trạng thái.                               |
| Hiệu ứng "hóa học phát sáng"       | `cyan-*`                              | Chỉ trên bề mặt tối và hình minh họa, không dùng cho UI thông thường.                                            |
| Phản hồi trạng thái                | `success`, `warning`, `error`, `info` | Không bao giờ chỉ dựa vào màu; luôn kèm icon hoặc chữ.                                                           |

Quy tắc cứng:

- Không hardcode hex/rgb/hsl hay màu Tailwind thô (`bg-blue-600`). Dùng token. Ngoại lệ phải có `color-exception: <lý do>` (ADR 0001).
- Mọi cặp chữ/nền phải đạt WCAG 2.2 AA: chữ thường ≥ 4,5:1, chữ lớn (≥ 24px hoặc ≥ 18,66px đậm) và thành phần giao diện ≥ 3:1. Test `tokens-contrast.test.ts` là cổng bắt buộc; thêm cặp mới vào test.
- Màu sáng hơn của bảng mới phải được đo, không đoán bằng mắt. Mặc định coi chữ trắng trên `primary-500` hoặc sáng hơn là **không đạt** cho chữ nhỏ.

## 3. Typography

- Font: **Be Vietnam Pro** (có subset tiếng Việt), `Geist Mono` cho mã (Exam Code, Student Code).
- Dùng Type Scale semantic: `text-h1`…`text-body-sm`, `text-label`, `text-caption`. Không dùng cỡ chữ tùy ý (`text-[10px]`). Chữ đọc được ≥ `text-xs`; chỉ nhãn nhỏ dùng `text-xxs`.
- Tiêu đề hero dùng class `text-hero`, tự đổi cỡ theo breakpoint (30 → 36 → 48px, và 56px từ 1280px) ngay trong CSS. Không ghép `text-h2 md:text-display` vì các lớp type scale nằm ngoài `@layer` nên luôn thắng biến thể responsive của Tailwind; cũng không dùng `clamp()` vì quy tắc Type Scale cấm.
- Chiều dài dòng đọc tối đa ≈ 70 ký tự. Body có `line-height` ≥ 1,5.
- Nội dung có công thức hóa học dùng KaTeX/mhchem; không thu nhỏ công thức dưới `text-sm`.

## 4. Responsive

Thiết kế **mobile-first**, dùng breakpoint mặc định của Tailwind.

| Thiết bị | Chiều rộng   | Lề ngang | Ghi chú                                                                                   |
| -------- | ------------ | -------- | ----------------------------------------------------------------------------------------- |
| Mobile   | 360 – 767px  | 16px     | 360px là mức nhỏ nhất được hỗ trợ. Một cột. Điều hướng bằng ngăn kéo (drawer).            |
| Tablet   | 768 – 1023px | 24px     | Hai cột khi hợp lý. Vẫn dùng ngăn kéo vì thanh điều hướng ngang không đủ chỗ cho 5–6 mục. |
| Desktop  | ≥ 1024px     | 32px     | Khung nội dung căn giữa, rộng dần theo màn hình (bảng dưới).                              |

Khung nội dung là lớp `app-container` (`globals.css`), dùng cho mọi trang trừ khu vực admin. Không tự viết `max-w-7xl`/`max-w-[1200px]` cho khung trang. Chiều rộng tối đa (đã gồm lề ngang):

| Màn hình | Khung tối đa    |
| -------- | --------------- |
| < 1280px | 100% chiều rộng |
| ≥ 1280px | 1280px          |
| ≥ 1536px | 1472px          |
| ≥ 1920px | 1696px          |

Văn bản dài (bài viết) vẫn tự giới hạn bề ngang bên trong khung để dễ đọc.

- Vùng bấm tối thiểu **44 × 44px** trên mọi thiết bị (nghiêm hơn mức 24px của WCAG 2.2 SC 2.5.8).
- Không có cuộn ngang ở bất kỳ chiều rộng nào từ 360px. Nội dung phản chảy ở 320px zoom 400% (SC 1.4.10).
- Phòng thi hỗ trợ đầy đủ mobile, tablet, desktop. Trên mobile hiển thị gợi ý "khuyến nghị làm bài trên máy tính", không chặn vào thi.
- Ảnh luôn có `width`/`height`, dùng `next/image` với `sizes` đúng, để tránh dịch chuyển bố cục.
- Kiểm tra bắt buộc ở ba chiều rộng: **360, 768, 1280**.

Các trang trong (thi thử, bài viết, hồ sơ, lịch học) bắt đầu bằng `PageHero` (`components/layout/page-hero.tsx`): dải nền xanh nhạt, tiêu đề `text-h1`, mô tả ngắn và vùng bộ lọc. Không tự dựng đầu trang riêng.

## 5. Trang chủ — cấu trúc khối

Thứ tự khối (đã thống nhất):

1. **Hero.** Tiêu đề: "Ôn luyện có trọng tâm / Vững vàng môn Hóa". Guest: nút chính "Thi thử V-SAT" (dẫn tới đăng nhập), nút phụ "Khám phá nền tảng" (cuộn tới khối giao diện thi). Student đã đăng nhập: nút chính "Chọn đề thi", hero kèm dải cá nhân. Không có dải tính năng dưới hero (đã bỏ; các mục đã có trong thanh điều hướng và các khối bên dưới).
2. **Giao diện thi** — khung mô phỏng phòng thi bằng HTML/CSS, nhãn "Giao diện minh họa", không có thao tác thật.
3. **Hành trình học** — 3 bước thật (nhận tài khoản, thi thử, xem điểm và bảng vinh danh), nối ngang trên desktop, không nêu số lần thi.
4. **Dữ liệu học tập và Bảng vinh danh** — hai cột. Dữ liệu học tập là minh họa, nhãn "Giao diện minh họa · Sắp ra mắt". Bảng vinh danh là Top 3 thật của đề mới nhất, dạng bục, tên rút gọn, ẩn trường với Guest.
5. **Phương pháp của Thầy Fat** — 3 nguyên tắc từ PRD, không ảnh người, không thành tích.
6. **Bài viết** — 3 bài mới nhất. Lượt xem chỉ hiện khi đủ lớn.
7. **FAQ** — 6 câu; số lần thi và nội dung xem được sau khi nộp đọc từ Exam Policy mặc định.
8. **CTA cuối trang** — Guest: "Đăng nhập". Student: "Chọn đề thi".
9. **Footer** — liên hệ lấy từ Site Info.

**Dải cá nhân của Student** (tối đa 4 ô): bài đang làm dở, đề mới chưa làm, buổi học kế tiếp, hạng ở đề gần nhất. Ô không có dữ liệu thì ẩn; nếu cả dải trống thì hiện một ô "Chọn đề thi đầu tiên".

**Điều hướng:** phẳng, không dropdown: Trang chủ, Thi thử, Bảng vinh danh, Bài viết, Lịch học (chỉ khi đã đăng nhập). "Liên hệ" cuộn tới footer hoặc FAQ.

Mỗi khối ≤ 200 dòng (quy tắc component); dữ liệu tĩnh ≥ 15 dòng đưa vào `.constants.ts`.

## 6. Tương tác và animation

| Quy tắc           | Giá trị                                                                                                                                                                                                                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Có mục đích       | Mỗi animation phải phục vụ phản hồi, dẫn mắt hoặc báo trạng thái. Không dùng để trang trí đơn thuần.                                                                                                                                                                                        |
| Thuộc tính        | Chỉ animate `transform` và `opacity`.                                                                                                                                                                                                                                                       |
| Thời lượng        | Tương tác (hover, nhấn, mở menu): **150–250 ms**. Hiện dần khi cuộn: **400–600 ms**.                                                                                                                                                                                                        |
| Easing            | `ease-out` khi vào, `ease-in` khi ra.                                                                                                                                                                                                                                                       |
| Hiện dần khi cuộn | Mỗi khối chỉ chạy **một lần**; dịch chuyển ≤ 16px. Các thẻ cùng hàng được so le (stagger) ngắn.                                                                                                                                                                                             |
| Chữ tiêu đề       | `TextReveal` (`components/motion`): hiện từng từ, trồi lên và hết nhòe. Đây là ngoại lệ có chủ đích cho quy tắc "chỉ animate `transform`/`opacity`" vì dùng thêm `filter: blur`. Chỉ dùng cho tiêu đề và đoạn mô tả hero, không dùng cho đoạn văn dài. Khi giảm chuyển động chỉ còn mờ dần. |
| Nút chính hero    | `AttentionCta`: hai vòng sóng lan tỏa từ viền nút, vệt sáng quét và mũi tên nhích, lặp vô hạn, chỉ dùng cho **một** nút hành động chính của hero (ngoại lệ thứ hai cho quy tắc không lặp vô hạn). Tắt khi giảm chuyển động.                                                                 |
| Slogan hero       | Tiêu đề hero luân phiên 4 câu (dữ liệu ở `HOME_HERO_DATA.slogans`), mỗi câu ~5,5 giây. Dừng khi rê chuột và đứng yên khi giảm chuyển động. Không có nút tạm dừng (chủ sở hữu quyết định bỏ), nên SC 2.2.2 chưa được đáp ứng đầy đủ. Trình đọc màn hình chỉ đọc câu đầu.                     |
| Biểu đồ theo dõi  | `AnalyticsPreview`: ô lịch hiện dần (`transform`/`opacity`), đường tiến bộ được vẽ từ trái sang phải bằng `clip-path` (ngoại lệ có chủ đích cho quy tắc "chỉ `transform`/`opacity`", chỉ chạy một lần khi cuộn tới). Khi giảm chuyển động hiện ngay trạng thái cuối.                        |
| Thư viện          | Chỉ `framer-motion` và CSS. Không dùng GSAP, Three.js, không khóa cuộn (scroll-jacking).                                                                                                                                                                                                    |
| Vòng lặp          | Không có vòng lặp vô hạn, trừ chuyển động nổi rất nhẹ của hình hero.                                                                                                                                                                                                                        |
| Giảm chuyển động  | Mọi animation trang trí phải tắt dưới `prefers-reduced-motion: reduce` trong `globals.css`. Nội dung không được ẩn nếu animation không chạy.                                                                                                                                                |
| Phòng thi         | Không animation trang trí. Đồng hồ đếm ngược dùng `ref` + `useImperativeHandle`, không re-render.                                                                                                                                                                                           |
| Phản hồi          | Nút có trạng thái hover, focus, active, disabled, loading rõ ràng. Thao tác > 400ms phải có chỉ báo tải.                                                                                                                                                                                    |

## 7. Khả năng truy cập (WCAG 2.2 AA)

Mức tuân thủ bắt buộc là **WCAG 2.2 AA** (ADR 0009). Checklist cho mọi màn hình:

- **Tương phản** theo mục 2; trạng thái focus có tương phản ≥ 3:1 với nền kề.
- **Bàn phím:** mọi chức năng dùng được bằng bàn phím; thứ tự Tab theo thứ tự đọc; vòng focus luôn nhìn thấy và **không bị header cố định che** (SC 2.4.11).
- **Vùng bấm** ≥ 44 × 44px (mục 4).
- **Cấu trúc:** một `h1` mỗi trang, thứ bậc tiêu đề liền mạch, có landmark (`header`, `nav`, `main`, `footer`), có liên kết "Bỏ qua tới nội dung".
- **Ngôn ngữ:** `<html lang="vi">`.
- **Hình ảnh:** hình trang trí `alt=""`; hình mang nội dung có `alt` mô tả. Không dùng chữ nằm trong hình.
- **Màu không đứng một mình:** đúng/sai, trạng thái dùng thêm icon và chữ.
- **Biểu mẫu:** mỗi trường có nhãn thấy được; lỗi gắn với trường (`aria-describedby`), thông báo lỗi bằng chữ cụ thể; không bắt nhập lại thông tin đã nhập (SC 3.3.7); không dùng kéo-thả làm cách duy nhất (SC 2.5.7).
- **Đăng nhập:** cho phép dán và trình quản lý mật khẩu; không bắt giải câu đố nhận thức (SC 3.3.8).
- **Phòng thi:** đồng hồ không chỉ báo bằng màu; cảnh báo sắp hết giờ có chữ và có thể đọc bằng trình đọc màn hình (`aria-live` ở mức lịch sự, không đọc từng giây).
- **Công thức hóa học:** KaTeX xuất MathML để trình đọc màn hình đọc được; không tắt phần này.
- **Zoom:** dùng được ở 200% và phản chảy ở 400%; không khóa hướng màn hình.

Kiểm tra: test tương phản token (đã có), test `axe` tự động cho từng trang chính (ADR 0009), và duyệt thủ công bằng bàn phím trước mỗi lần ra mắt lớn.

## 8. Hiệu năng

- Trang chủ nhắm **LCP ≤ 2,5s** trên mạng 4G trung bình và **CLS ≤ 0,1**.
- Ảnh theo ngân sách trong `docs/design/homepage-image-prompts.md` (tổng ≤ 600 KB).
- Ảnh hero là LCP: `priority`, không lazy. Ảnh dưới màn hình: lazy.
- Không nạp thư viện animation lớn cho hiệu ứng trang chủ; ưu tiên CSS. Component có `"use client"` chỉ ở lá tương tác (quy tắc React 19).
- Trang chủ là RSC; dữ liệu công khai (Bảng vinh danh, bài viết) lấy ở server và cache theo `revalidate`.

## 9. Cách thêm vào hệ thống

Thay đổi hoặc thêm token, component phải:

1. Có token semantic, không dùng token primitive trực tiếp trong component.
2. Hiện trên trang `/design`.
3. Đi qua test tương phản và test `no-hardcoded-colors`.
4. Kiểm tra ở 360, 768, 1280.
