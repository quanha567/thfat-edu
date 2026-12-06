# Prompt tạo hình minh họa — Trang chủ ThFat Edu

Bộ hình 3D kiểu **kính trong suốt bóng loáng** (glassmorphism) theo mockup trang chủ. Gemini, Midjourney, ... đều sinh ảnh từ chữ không ổn định, nên **luôn dùng ảnh tham chiếu** (xem "Quy trình").

## Quy trình (làm theo thứ tự)

1. **Cắt ảnh tham chiếu từ mockup.** Cắt riêng từng vật thể (bình hóa học, tờ đề, cụm phân tử, cúp, ...) khỏi mockup, không lấy nền sóng xanh.
2. **Sinh hero trước** bằng ảnh tham chiếu và prompt hero bên dưới. Kiểm tra màu và độ trong của kính.
3. **Dùng hero đã duyệt làm tham chiếu phong cách** cho mọi icon còn lại, thêm câu: `Use the same visual style, materials and colors as the attached image.` Cả bộ sẽ đồng bộ.
4. **Đặt lên trang.** Ảnh đặt trên nền sáng thì **không cần tách nền**: dùng `mix-blend-multiply` để nền trắng hòa vào nền trang và giữ được độ trong của kính (các icon nhỏ làm vậy). Riêng hero đã có bản WebP nền trong suốt (`hero-flask-clear.webp`, 82 KB), đặt thẳng lên nền, không dùng multiply (xem `hero-visual.tsx`). Không đặt `transform` ở thẻ cha của ảnh, vì nó chặn hiệu ứng này. Ảnh đặt trên nền **đậm** (khối CTA) vẫn cần tách nền thật, hoặc đặt trên một ô nền sáng.
5. Cắt sát chủ thể, rồi nén AVIF/WebP theo ngân sách.

Nếu công cụ không nhận ảnh tham chiếu, dùng **Prompt nền** và **Prompt riêng** bên dưới, và chấp nhận chỉnh vài lần.

## Prompt nền (dán đầu mọi prompt)

Dùng tên màu, **không dùng mã hex** (mô hình sinh ảnh không hiểu mã hex).

```
Glossy 3D glassmorphism illustration. Translucent glass and soft glossy plastic,
rounded smooth shapes, bright soft studio lighting, strong white specular highlights,
subtle inner glow. Colors: bright cobalt blue as the main color, sky blue and very pale
blue for glass, white highlights, a soft cyan glow inside liquids, tiny warm gold accents
only. Modern educational chemistry theme, clean and minimal.
Background: pure solid white, completely flat, no gradient, no floor, no cast shadow,
no ground reflection. No text, no letters, no numbers, no logo, no watermark, no people.
```

**Prompt phủ định** (nếu có): `text, letters, watermark, logo, person, dark background, floor shadow, gradient background, clay, matte, opaque, photorealistic photo`

## Quy tắc chung

| Mục             | Quy định                                                                                                                                              |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tỉ lệ           | Ghi **ngay trong câu lệnh** (ví dụ `Create a 4:3 landscape image.`), vì công cụ thường bỏ qua tỉ lệ ghi ở chỗ khác.                                   |
| Nền             | Sinh trên nền trắng phẳng rồi **tách nền** thành trong suốt (remove.bg hoặc công cụ tương đương). Không có bóng sàn, để việc tách dễ hơn.             |
| Chữ trong hình  | **Không có.** Mọi chữ do HTML đảm nhiệm để đọc được, dịch được và đạt WCAG. Mockup có chữ "V-SAT" trên tờ đề; ta bỏ chữ này và chỉ giữ huy hiệu tích. |
| Watermark       | Một số công cụ gắn watermark nhìn thấy được lên ảnh. Kiểm tra điều khoản của công cụ trước khi dùng ảnh trên site.                                    |
| Xuất file       | AVIF (chính) + WebP (dự phòng). Không dùng PNG/JPG cho hình trang chủ.                                                                                |
| Ngân sách       | Hero ≤ **150 KB**; hình lớn ≤ **100 KB**; icon ≤ **40 KB**. Tổng ảnh trang chủ ≤ **600 KB**.                                                          |
| Kích thước xuất | Gấp **2 lần** kích thước hiển thị tối đa (cho màn hình retina).                                                                                       |
| `alt`           | Hình trang trí dùng `alt=""`.                                                                                                                         |

## Danh sách hình

### 1. Hero — `hero-flask`

| Thuộc tính | Giá trị                                 |
| ---------- | --------------------------------------- |
| Tỉ lệ      | 4:3                                     |
| Xuất       | 1600 × 1200 (hiển thị tối đa 640 × 480) |
| Ngân sách  | ≤ 150 KB                                |
| Tải        | `priority`, không lazy (đây là LCP)     |

Prompt riêng:

```
Create a 4:3 landscape image. In the center, a large upright glass Erlenmeyer flask,
transparent glass with a bright glowing blue liquid filling the lower half, a few small
bubbles, a glossy highlight along the rim. Behind it on the right, a rounded-square exam
card tilted about 15 degrees, white to pale blue, with a large blue checkmark badge and
faint blank placeholder lines (no text). Around the flask, two clusters of large glossy
translucent blue glass spheres connected by thin rods, like molecule models: one cluster
at the upper left of the flask, one at the right edge. Leave some empty space around the
group.
```

Chuyển động: một chuyển động nổi lên xuống rất nhẹ (xem `DESIGN_PRINCIPLES.md` §6), tắt khi `prefers-reduced-motion`.

### 2. Cách hoạt động — 3 icon, `step-account`, `step-exam`, `step-result`

Tỉ lệ 1:1, xuất 512 × 512 (hiển thị 96 × 96), ≤ 40 KB mỗi icon. Thêm câu đầu: `Create a square 1:1 image of a single glossy 3D icon object.`

- `step-account` — `a glass envelope with a glowing ticket card sticking out`
- `step-exam` — `a glass stopwatch in front of a small computer monitor showing blank multiple-choice circles`
- `step-result` — `a golden trophy cup on a small glossy blue podium`

### 3. Tính năng — 4 icon

Tỉ lệ 1:1, xuất 384 × 384 (hiển thị 64 × 64), ≤ 30 KB mỗi icon.

- `feature-exam` — `a rounded exam paper with a glossy lightning bolt badge and checkmarks`
- `feature-leaderboard` — `a golden trophy cup with a small star`
- `feature-class` — `a glass calendar with a small graduation cap on top`
- `feature-analytics` (thẻ "Sắp ra mắt", làm nhạt khi hiển thị) — `a glossy blue bar chart with a magnifying glass`

### 4. Phương pháp — 3 icon

Tỉ lệ 1:1, xuất 384 × 384 (hiển thị 64 × 64), ≤ 30 KB mỗi icon.

- `method-focus` — `a glossy dartboard target with an arrow in the bullseye`
- `method-practice` — `a stack of rounded glass question cards, the top one with a checkmark`
- `method-understand` — `a glowing glass light bulb above an open book`

### 5. CTA cuối trang — `cta-rocket`

Tỉ lệ 1:1, xuất 768 × 768 (hiển thị tối đa 240 × 240), ≤ 100 KB, lazy.

```
Create a square 1:1 image. A small glossy rocket launching upward from a soft white
cloud, tiny glass molecule spheres orbiting it.
```

Hình này đặt trên khối nền đậm: kiểm tra bằng mắt vì ảnh sinh trên nền trắng có thể có vầng sáng.

### 6. Ảnh chia sẻ — `og-home`

1200 × 630, làm bằng công cụ thiết kế (Figma), **không sinh bằng AI** vì cần chữ và logo đúng. Dùng `hero-flask` làm nền.

## Đặt tên và vị trí file

`thfat-edu-fe/public/images/home/<tên>.avif` và `.webp`. Dùng `next/image` với `width`/`height` đúng tỉ lệ để tránh dịch chuyển bố cục (CLS).
