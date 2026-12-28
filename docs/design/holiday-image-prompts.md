# Prompt tạo hình minh họa — Chủ đề lễ hội

Cùng quy trình, prompt nền, quy tắc định dạng và ngân sách với [homepage-image-prompts.md](homepage-image-prompts.md). Dưới đây chỉ ghi phần khác.

## Tết Nguyên đán — `hero-tet`

| Thuộc tính | Giá trị                                            |
| ---------- | -------------------------------------------------- |
| Tỉ lệ      | 4:3                                                |
| Xuất       | 1200 × 896, **nền trong suốt** (tách nền)          |
| Ngân sách  | ≤ 150 KB                                           |
| Định dạng  | WebP                                               |
| Vị trí     | `thfat-edu-fe/public/images/holiday/hero-tet.webp` |

**Ảnh tham chiếu:** `public/images/home/hero-flask-clear.webp`, để giữ cùng phong cách kính bóng.

```
Use the same visual style, materials and lighting as the attached image.
Create a 4:3 landscape image. In the center, the same upright glass Erlenmeyer flask with
glowing blue liquid, holding a blooming yellow apricot blossom branch like a vase. Beside
it, a pink peach blossom branch, two small glossy red envelopes with plain gold circles
(no text), a few gold coins and two small translucent red paper lanterns. Keep the large
translucent blue molecule spheres. Warm, festive Vietnamese Lunar New Year mood.
Background: pure solid white, completely flat, no floor, no shadow. No text, no letters,
no numbers, no logo, no people.
```

Phần "Colors" của prompt nền chỉ cho phép xanh và một chút vàng. Với ảnh Tết, thay câu đó bằng:
`Colors: bright cobalt blue and pale blue, warm red, apricot yellow, soft pink and warm gold.`

## Sau khi có ảnh

1. Đặt file đúng đường dẫn ở trên.
2. Khai báo `heroImage` cho chủ đề `tet` trong `thfat-edu-fe/src/features/holiday/constants/holiday.constants.ts`.

Khi chưa khai báo, trang chủ giữ ảnh hero thường; hoa và nền Tết vẫn hiện.
