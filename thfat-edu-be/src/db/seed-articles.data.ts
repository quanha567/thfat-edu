import type { TArticleStatus } from "./schema";

export type TSeedArticleCategory = {
  name: string;
  slug: string;
  description?: string;
};

export type TSeedArticle = {
  title: string;
  slug: string;
  excerpt?: string;
  thumbnailUrl?: string;
  /** Markdown, công thức dùng LaTeX ($...$ / $$...$$). */
  content: string;
  status: TArticleStatus;
  /** Phải trùng `slug` của một chủ đề trong SEED_ARTICLE_CATEGORIES. */
  categorySlug?: string;
};

export const SEED_ARTICLE_CATEGORIES: TSeedArticleCategory[] = [
  {
    name: "Ôn thi VSAT",
    slug: "on-thi-vsat",
    description: "Thông tin, lộ trình và chiến lược làm bài cho kỳ thi đánh giá đầu vào VSAT.",
  },
  {
    name: "Hóa học 12",
    slug: "hoa-hoc-12",
    description: "Lý thuyết trọng tâm và phương pháp giải bài tập Hóa học THPT.",
  },
  {
    name: "Phương pháp học tập",
    slug: "phuong-phap-hoc-tap",
    description: "Kỹ năng tự học, quản lý thời gian và tâm lý phòng thi.",
  },
];

const VSAT_OVERVIEW = String.raw`# VSAT là gì? Tổng quan và cách chuẩn bị cho thí sinh

> VSAT là kỳ thi đánh giá đầu vào đại học thực hiện trên máy tính. Hiểu đúng hình thức thi giúp bạn ôn đúng trọng tâm ngay từ đầu.

## 1. VSAT là gì?

VSAT là kỳ thi đánh giá đầu vào đại học theo hình thức **trắc nghiệm trên máy tính**. Kết quả có thể được các trường đại học sử dụng trong xét tuyển cùng với các phương thức khác.

> **Lưu ý:** cấu trúc đề, số môn, thời gian và lịch thi có thể thay đổi theo từng năm. Hãy luôn đối chiếu với thông báo chính thức của đơn vị tổ chức kỳ thi và của trường bạn dự định đăng ký.

## 2. Vì sao cần ôn khác với thi tốt nghiệp?

- **Làm bài trên màn hình:** bạn không thể gạch chân hay viết nháp lên đề; cần quen với việc đọc đề trên máy và tính toán ra giấy nháp.
- **Áp lực thời gian:** số câu nhiều trong thời gian giới hạn, đòi hỏi tốc độ và khả năng bỏ qua câu khó để quay lại sau.
- **Kiến thức nền rộng:** đề thường kiểm tra nhiều mức độ, từ nhận biết đến vận dụng.

## 3. Ba giai đoạn chuẩn bị

### Giai đoạn 1 — Hệ thống hóa kiến thức
Rà lại toàn bộ chương trình, ghi ra những chuyên đề còn yếu. Với môn Hóa học, hãy lập bảng: *chuyên đề – công thức/phản ứng cốt lõi – dạng bài thường gặp*.

### Giai đoạn 2 — Luyện dạng bài
Làm bài theo chuyên đề, mỗi chuyên đề từ dễ đến khó. Mỗi bài sai phải ghi lại **nguyên nhân sai** (hổng kiến thức, tính nhầm, đọc sai đề).

### Giai đoạn 3 — Luyện đề và quen phòng thi
Làm đề tổng hợp có bấm giờ, ưu tiên luyện trên máy để quen thao tác. Sau mỗi đề, phân tích thời gian dành cho từng nhóm câu.

## 4. Những việc nên làm ngay hôm nay

1. Đọc kỹ thông báo chính thức về kỳ thi mà bạn dự định tham gia.
2. Xác định các trường và ngành mục tiêu, xem trường đó có dùng kết quả VSAT hay không.
3. Lập lịch ôn tập theo tuần (xem bài *Lộ trình ôn thi VSAT môn Hóa học trong 12 tuần*).
4. Làm một đề thử để biết điểm xuất phát của mình.

## Kết luận

Chuẩn bị tốt cho VSAT là sự kết hợp giữa **kiến thức vững**, **kỹ năng làm bài trắc nghiệm** và **tâm lý ổn định**. Bắt đầu sớm, ôn đều đặn mỗi ngày sẽ hiệu quả hơn nhiều so với học dồn.
`;

const VSAT_CHEM_ROADMAP = String.raw`# Lộ trình ôn thi VSAT môn Hóa học trong 12 tuần

> Một lộ trình rõ ràng giúp bạn biết mỗi tuần cần làm gì, thay vì ôn dàn trải rồi bỏ sót chuyên đề.

## Nguyên tắc chung

- Mỗi ngày học **60–90 phút** môn Hóa, đều đặn thay vì học dồn.
- Mỗi tuần dành **1 buổi** làm lại các câu đã sai.
- Cuối mỗi giai đoạn làm **1 đề tổng hợp** có bấm giờ.

## Giai đoạn 1 (tuần 1–4): Nền tảng

| Tuần | Nội dung | Mục tiêu |
|------|----------|----------|
| 1 | Cấu tạo nguyên tử, bảng tuần hoàn, liên kết hóa học | Nắm cấu hình electron, quy luật biến thiên tính chất |
| 2 | Phản ứng oxi hóa – khử, tốc độ phản ứng, cân bằng hóa học | Cân bằng phương trình, xét chiều chuyển dịch cân bằng |
| 3 | Sự điện li, pH, dung dịch | Tính pH, nồng độ ion, phản ứng trao đổi ion |
| 4 | Phi kim: halogen, oxi – lưu huỳnh, nitơ – photpho, cacbon – silic | Tính chất, điều chế, nhận biết |

## Giai đoạn 2 (tuần 5–8): Hóa vô cơ và hữu cơ trọng tâm

| Tuần | Nội dung | Mục tiêu |
|------|----------|----------|
| 5 | Đại cương kim loại, điện hóa, ăn mòn | Dãy điện hóa, điện phân, pin điện |
| 6 | Kim loại kiềm, kiềm thổ, nhôm, sắt, crom | Phản ứng đặc trưng, bài toán hỗn hợp |
| 7 | Hiđrocacbon, ancol – phenol, anđehit – axit cacboxylic | Danh pháp, tính chất, phản ứng đặc trưng |
| 8 | Este – lipit, cacbohiđrat, amin – amino axit – protein, polime | Bài toán đốt cháy, thủy phân, đồng phân |

## Giai đoạn 3 (tuần 9–11): Luyện dạng bài

- Tuần 9: bảo toàn electron, bảo toàn khối lượng, bảo toàn nguyên tố.
- Tuần 10: bài toán CO2/SO2 tác dụng dung dịch kiềm, bài toán hỗn hợp kim loại – muối.
- Tuần 11: bài toán hữu cơ tổng hợp, bài thực hành – thí nghiệm, nhận biết.

## Giai đoạn 4 (tuần 12): Nước rút

- Làm **2–3 đề tổng hợp** có bấm giờ, mô phỏng điều kiện phòng thi.
- Ôn lại sổ tay các lỗi sai thường gặp.
- Ngủ đủ giấc, giảm cường độ vào 2 ngày cuối; **không học kiến thức mới**.

## Cách theo dõi tiến độ

Sau mỗi tuần, tự trả lời ba câu hỏi:

1. Chuyên đề nào mình làm đúng trên 80%?
2. Chuyên đề nào còn sai nhiều, cần dành thêm thời gian?
3. Mình mất thời gian nhiều nhất ở dạng câu nào?

> Lộ trình trên chỉ là khung tham khảo. Hãy điều chỉnh theo trình độ và thời gian thực tế của bạn.
`;

const REDOX_BALANCING = String.raw`# Cân bằng phản ứng oxi hóa – khử bằng phương pháp thăng bằng electron

> Chỉ cần nhớ nguyên tắc "số electron cho bằng số electron nhận", bạn có thể cân bằng hầu hết phản ứng oxi hóa – khử.

## 1. Nguyên tắc

Trong phản ứng oxi hóa – khử:

$$\text{Tổng số electron chất khử nhường} = \text{Tổng số electron chất oxi hóa nhận}$$

## 2. Các bước thực hiện

1. **Xác định số oxi hóa** của các nguyên tố, tìm nguyên tố có số oxi hóa thay đổi.
2. Viết **quá trình oxi hóa** (nhường e) và **quá trình khử** (nhận e).
3. **Nhân hệ số** sao cho tổng electron nhường bằng tổng electron nhận.
4. Đặt hệ số vào phương trình, cân bằng các nguyên tố còn lại (kim loại, gốc axit, H, O).
5. **Kiểm tra** số nguyên tử mỗi nguyên tố hai vế.

## 3. Ví dụ 1: Cu + HNO3 loãng

$$Cu + HNO_3 \rightarrow Cu(NO_3)_2 + NO + H_2O$$

- Quá trình oxi hóa: $Cu^0 \rightarrow Cu^{+2} + 2e$
- Quá trình khử: $N^{+5} + 3e \rightarrow N^{+2}$

Nhân hệ số: oxi hóa ×3, khử ×2 (cùng được 6e):

$$3Cu + 8HNO_3 \rightarrow 3Cu(NO_3)_2 + 2NO + 4H_2O$$

Trong 8 phân tử $HNO_3$ có 2 phân tử đóng vai trò chất oxi hóa (tạo NO) và 6 phân tử đóng vai trò môi trường (tạo muối).

## 4. Ví dụ 2: FeS2 + O2

$$FeS_2 + O_2 \rightarrow Fe_2O_3 + SO_2$$

Ở $FeS_2$, Fe có số oxi hóa +2 và S có số oxi hóa −1.

- Quá trình oxi hóa: $FeS_2 \rightarrow Fe^{+3} + 2S^{+4} + 11e$ (Fe nhường 1e, hai S nhường 10e)
- Quá trình khử: $O_2 + 4e \rightarrow 2O^{-2}$

Nhân hệ số: oxi hóa ×4, khử ×11 (cùng được 44e):

$$4FeS_2 + 11O_2 \rightarrow 2Fe_2O_3 + 8SO_2$$

Kiểm tra: Fe: 4 = 4; S: 8 = 8; O: 22 = 6 + 16 = 22. ✔

## 5. Lỗi sai thường gặp

- Quên rằng một chất có thể **vừa là môi trường vừa là chất oxi hóa** (như $HNO_3$, $H_2SO_4$ đặc).
- Xác định sai số oxi hóa của nguyên tố trong hợp chất đặc biệt như $FeS_2$, $Fe_3O_4$.
- Chỉ cân bằng electron mà quên kiểm tra lại số nguyên tử H và O.

## Kết luận

Hãy luyện cân bằng thật nhanh: xác định số oxi hóa, tìm bội số chung của số electron, rồi kiểm tra lại. Kỹ năng này là nền tảng cho các bài toán bảo toàn electron.
`;

const PH_CALCULATION = String.raw`# Tính pH của dung dịch: công thức và ví dụ minh họa

> Nắm vững vài công thức cơ bản, bạn có thể giải nhanh phần lớn bài toán pH trong đề thi trắc nghiệm.

## 1. Công thức cần nhớ

$$pH = -\lg[H^+] \qquad pOH = -\lg[OH^-]$$

Ở $25^\circ C$:

$$[H^+][OH^-] = 10^{-14} \qquad pH + pOH = 14$$

- $pH < 7$: môi trường axit
- $pH = 7$: môi trường trung tính
- $pH > 7$: môi trường bazơ

## 2. Axit mạnh, bazơ mạnh

**Ví dụ 1.** Dung dịch HCl 0,01M. HCl điện li hoàn toàn nên $[H^+] = 0{,}01 = 10^{-2}$ M, suy ra $pH = 2$.

**Ví dụ 2.** Dung dịch $Ba(OH)_2$ 0,005M. Mỗi mol $Ba(OH)_2$ cho 2 mol $OH^-$ nên $[OH^-] = 0{,}01$ M, $pOH = 2$ và $pH = 12$.

## 3. Axit yếu

Với axit yếu HA nồng độ $C$, hằng số $K_a$ (khi điện li ít, $C \gg [H^+]$):

$$[H^+] \approx \sqrt{K_a \cdot C}$$

**Ví dụ 3.** Dung dịch $CH_3COOH$ 0,1M, $K_a = 1{,}8 \cdot 10^{-5}$.

$$[H^+] \approx \sqrt{1{,}8 \cdot 10^{-5} \times 0{,}1} \approx 1{,}34 \cdot 10^{-3} \Rightarrow pH \approx 2{,}87$$

## 4. Trộn dung dịch axit và bazơ

**Ví dụ 4.** Trộn 100 mL dung dịch HCl 0,1M với 100 mL dung dịch NaOH 0,06M. Tính pH (bỏ qua sự thay đổi thể tích).

- $n_{H^+} = 0{,}1 \times 0{,}1 = 0{,}01$ mol
- $n_{OH^-} = 0{,}1 \times 0{,}06 = 0{,}006$ mol
- $H^+$ dư: $0{,}01 - 0{,}006 = 0{,}004$ mol
- Thể tích sau trộn: 0,2 L, nên $[H^+] = 0{,}004 / 0{,}2 = 0{,}02$ M

$$pH = -\lg 0{,}02 \approx 1{,}70$$

## 5. Pha loãng

Khi pha loãng dung dịch axit mạnh 10 lần, $[H^+]$ giảm 10 lần nên pH tăng 1 đơn vị (nếu axit đủ đặc, chưa tiến gần $pH = 7$).

## 6. Lỗi sai thường gặp

- Quên nhân hệ số 2 với bazơ hai nấc như $Ba(OH)_2$, $Ca(OH)_2$.
- Quên chia cho **tổng thể tích** sau khi trộn.
- Dùng công thức axit mạnh cho axit yếu.
- Bỏ qua việc xác định chất nào dư trước khi tính pH.

## Kết luận

Quy trình giải gọn: **xác định chất dư → tính nồng độ $H^+$ hoặc $OH^-$ → tính pH**. Luyện đủ các dạng trên là bạn đã xử lý tốt phần lớn câu pH trong đề.
`;

const ELECTRON_CONSERVATION = String.raw`# Bảo toàn electron: giải nhanh bài toán kim loại tác dụng với axit

> Thay vì viết từng phương trình, chỉ cần tính tổng electron kim loại nhường và electron chất oxi hóa nhận.

## 1. Ý tưởng

Trong mọi phản ứng oxi hóa – khử:

$$\sum n_e \text{ (nhường)} = \sum n_e \text{ (nhận)}$$

Điều này đặc biệt hữu ích khi đề cho hỗn hợp hoặc sản phẩm khử phức tạp.

## 2. Các bước giải

1. Xác định **chất khử** và **số oxi hóa cuối** của kim loại (ví dụ Fe lên +3 hay +2).
2. Tính số mol electron nhường.
3. Viết bán phản ứng nhận electron của chất oxi hóa.
4. Cân bằng electron và tìm đại lượng cần tính.

## 3. Bán phản ứng nhận electron thường gặp

| Chất oxi hóa | Sản phẩm khử | Bán phản ứng |
|--------------|--------------|--------------|
| $H^+$ (HCl, $H_2SO_4$ loãng) | $H_2$ | $2H^+ + 2e \rightarrow H_2$ |
| $HNO_3$ loãng | NO | $NO_3^- + 4H^+ + 3e \rightarrow NO + 2H_2O$ |
| $HNO_3$ đặc | $NO_2$ | $NO_3^- + 2H^+ + 1e \rightarrow NO_2 + H_2O$ |
| $H_2SO_4$ đặc, nóng | $SO_2$ | $SO_4^{2-} + 4H^+ + 2e \rightarrow SO_2 + 2H_2O$ |

## 4. Ví dụ 1

Hòa tan hoàn toàn 5,4 g Al trong dung dịch $HNO_3$ loãng dư, thu được khí NO là sản phẩm khử duy nhất (đktc). Tính thể tích NO.

- $n_{Al} = 5{,}4 / 27 = 0{,}2$ mol, mỗi Al nhường 3e nên nhường tổng $0{,}6$ mol e
- Mỗi NO nhận 3e nên $n_{NO} = 0{,}6 / 3 = 0{,}2$ mol

$$V_{NO} = 0{,}2 \times 22{,}4 = 4{,}48 \text{ lít}$$

## 5. Ví dụ 2

Cho 11,2 g Fe tác dụng với dung dịch $H_2SO_4$ đặc, nóng, dư, thu được $SO_2$ là sản phẩm khử duy nhất (đktc). Tính thể tích $SO_2$.

- $n_{Fe} = 11{,}2 / 56 = 0{,}2$ mol. Với axit đặc, nóng, dư, Fe lên $Fe^{3+}$ nên nhường $0{,}2 \times 3 = 0{,}6$ mol e
- Mỗi $SO_2$ nhận 2e nên $n_{SO_2} = 0{,}6 / 2 = 0{,}3$ mol

$$V_{SO_2} = 0{,}3 \times 22{,}4 = 6{,}72 \text{ lít}$$

## 6. Những điểm dễ sai

- **Fe + HCl hoặc $H_2SO_4$ loãng** chỉ tạo $Fe^{2+}$; **Fe + $HNO_3$ hoặc $H_2SO_4$ đặc, nóng** (dư axit) tạo $Fe^{3+}$.
- Với kim loại mạnh (Mg, Al, Zn) tác dụng $HNO_3$, hãy cân nhắc khả năng tạo $NH_4NO_3$ nếu đề không nói rõ sản phẩm khử.
- Al, Fe, Cr **thụ động** trong $HNO_3$ đặc nguội và $H_2SO_4$ đặc nguội.

## Kết luận

Bảo toàn electron giúp rút gọn bài toán chỉ còn vài dòng. Hãy thuộc bảng bán phản ứng nhận electron và luôn kiểm tra số oxi hóa cuối của kim loại.
`;

const CBT_TIME_MANAGEMENT = String.raw`# Chiến lược làm bài trắc nghiệm trên máy tính và quản lý thời gian

> Cùng một kiến thức, người biết phân bổ thời gian thường đạt điểm cao hơn người làm lần lượt từ câu đầu đến câu cuối.

## 1. Chuẩn bị trước khi vào phòng thi

- Mang đủ giấy nháp, bút và các giấy tờ theo quy định (kiểm tra thông báo chính thức).
- Ngủ đủ giấc, ăn nhẹ, đến sớm để làm quen vị trí ngồi và thiết bị.
- Ôn nhanh sổ tay công thức và lỗi sai, **không học kiến thức mới** trong ngày thi.

## 2. Chiến lược 3 vòng

**Vòng 1 — Lấy điểm chắc (khoảng 40–50% thời gian).**
Làm các câu bạn đọc là biết cách giải. Câu nào chưa nghĩ ra hướng đi trong khoảng 30–45 giây thì **đánh dấu và bỏ qua**.

**Vòng 2 — Câu cần tính toán (khoảng 35–40% thời gian).**
Quay lại các câu đã đánh dấu, ưu tiên những câu bạn thấy có thể giải được.

**Vòng 3 — Câu khó và rà soát (phần còn lại).**
Thử loại trừ đáp án; kiểm tra lại các câu dễ sai về đơn vị, dấu và làm tròn.

## 3. Kỹ thuật làm trắc nghiệm

- **Đọc kỹ từ khóa** như "không", "sai", "đúng", "duy nhất", "dư", "hoàn toàn".
- **Loại trừ đáp án** trước khi tính để thu hẹp lựa chọn.
- **Ước lượng đơn vị và bậc độ lớn** để phát hiện kết quả vô lý.
- Không dành quá 2 phút cho một câu ở vòng 1.
- Nếu hệ thống không trừ điểm câu sai, hãy **không bỏ trống** câu nào.

## 4. Kiểm soát tâm lý

- Gặp câu lạ, hít thở sâu và chuyển sang câu tiếp theo; đừng để một câu làm mất nhịp cả bài.
- Mỗi 15–20 phút liếc nhanh đồng hồ để điều chỉnh tốc độ, không nhìn liên tục.
- Nhắc bản thân: đề được thiết kế để phân loại thí sinh, **không ai làm hết** mọi câu khó.

## 5. Cách luyện tập

1. Làm đề **có bấm giờ**, ưu tiên luyện trên máy tính.
2. Ghi lại thời gian cho từng nhóm câu và tìm nhóm bạn "tiêu tốn" nhiều nhất.
3. Sau mỗi đề, phân loại lỗi: *hổng kiến thức*, *tính sai*, *đọc nhầm đề*, *hết thời gian*.

## Kết luận

Kỹ năng làm bài cần được luyện như kiến thức. Hãy luyện chiến lược 3 vòng trong các đề thử để đến phòng thi bạn đã có sẵn "nhịp" của riêng mình.
`;

const CHEM_COMMON_MISTAKES = String.raw`# 8 lỗi sai thường gặp khi ôn thi Hóa học và cách tránh

> Phần lớn điểm mất đi không phải vì không biết, mà vì nhầm ở những chi tiết quen thuộc. Hãy rà lại danh sách này trước khi thi.

## 1. Nhầm số oxi hóa của sắt

- Fe + HCl, Fe + $H_2SO_4$ loãng cho $FeCl_2$, $FeSO_4$ (Fe lên +2).
- Fe + $Cl_2$ cho $FeCl_3$; Fe + $HNO_3$ hoặc $H_2SO_4$ đặc, nóng (dư axit) cho muối Fe(III).
- Fe dư sẽ khử tiếp $Fe^{3+}$ về $Fe^{2+}$: $Fe + 2Fe^{3+} \rightarrow 3Fe^{2+}$.

## 2. Quên rằng $HNO_3$ không tạo khí $H_2$

Khi kim loại tác dụng $HNO_3$, sản phẩm khử là các hợp chất của nitơ ($NO_2$, NO, $N_2O$, $N_2$, $NH_4NO_3$), **không phải** $H_2$.

## 3. Sai tỉ lệ khi $CO_2$ tác dụng với dung dịch kiềm

Đặt $T = n_{OH^-} / n_{CO_2}$:

- $T \le 1$: chỉ tạo $HCO_3^-$
- $1 < T < 2$: tạo hỗn hợp $HCO_3^-$ và $CO_3^{2-}$
- $T \ge 2$: chỉ tạo $CO_3^{2-}$

## 4. Quên chất dư khi tính toán

Trước khi tính theo phương trình, hãy xác định **chất hết, chất dư**. Sai ở bước này kéo theo sai toàn bộ kết quả.

## 5. Bỏ sót phản ứng phụ trong hữu cơ

- Este tác dụng NaOH: nhớ phân biệt este của phenol (tạo thêm nước và hai muối).
- Đốt cháy: kiểm tra có sản phẩm chứa N (amin, amino axit) hay không.
- Phản ứng tráng bạc: HCHO cho tỉ lệ 1 : 4, các anđehit đơn chức khác 1 : 2.

## 6. Nhầm giữa điều kiện đktc và điều kiện thường

Thể tích mol khí ở đktc là 22,4 L/mol. Nếu đề cho điều kiện khác, hãy dùng phương trình $PV = nRT$.

## 7. Làm tròn quá sớm

Giữ nhiều chữ số thập phân trong các bước trung gian, chỉ làm tròn ở kết quả cuối.

## 8. Đọc không kỹ câu hỏi

Các từ như "sai", "không", "duy nhất", "hoàn toàn", "ít nhất" thường đảo ngược ý của cả câu.

## Cách tạo "sổ lỗi sai"

1. Mỗi lần sai, ghi: **đề – đáp án đúng – nguyên nhân sai – cách tránh**.
2. Cuối tuần, đọc lại và làm lại các câu đó.
3. Trước kỳ thi, chỉ cần ôn sổ này và sổ công thức.

> Một sổ lỗi sai cá nhân hiệu quả hơn việc làm thêm hàng chục đề mới mà không rút kinh nghiệm.
`;

export const SEED_ARTICLES: TSeedArticle[] = [
  {
    title: "VSAT là gì? Tổng quan và cách chuẩn bị cho thí sinh",
    slug: "vsat-la-gi-tong-quan-va-cach-chuan-bi",
    excerpt:
      "VSAT là kỳ thi đánh giá đầu vào đại học thi trên máy tính. Hiểu đúng hình thức thi giúp bạn ôn đúng trọng tâm ngay từ đầu.",
    content: VSAT_OVERVIEW,
    status: "published",
    categorySlug: "on-thi-vsat",
  },
  {
    title: "Lộ trình ôn thi VSAT môn Hóa học trong 12 tuần",
    slug: "lo-trinh-on-thi-vsat-mon-hoa-hoc-12-tuan",
    excerpt:
      "Khung lộ trình 12 tuần chia thành 4 giai đoạn: nền tảng, trọng tâm, luyện dạng bài và nước rút.",
    content: VSAT_CHEM_ROADMAP,
    status: "published",
    categorySlug: "on-thi-vsat",
  },
  {
    title: "Chiến lược làm bài trắc nghiệm trên máy tính và quản lý thời gian",
    slug: "chien-luoc-lam-bai-trac-nghiem-tren-may-tinh",
    excerpt:
      "Chiến lược 3 vòng, kỹ thuật loại trừ đáp án và cách giữ bình tĩnh để tối ưu điểm số trong phòng thi.",
    content: CBT_TIME_MANAGEMENT,
    status: "published",
    categorySlug: "phuong-phap-hoc-tap",
  },
  {
    title: "Cân bằng phản ứng oxi hóa – khử bằng phương pháp thăng bằng electron",
    slug: "can-bang-phan-ung-oxi-hoa-khu-thang-bang-electron",
    excerpt:
      "Các bước cân bằng phản ứng oxi hóa – khử, kèm hai ví dụ có lời giải và những lỗi sai thường gặp.",
    content: REDOX_BALANCING,
    status: "published",
    categorySlug: "hoa-hoc-12",
  },
  {
    title: "Tính pH của dung dịch: công thức và ví dụ minh họa",
    slug: "tinh-ph-cua-dung-dich-cong-thuc-va-vi-du",
    excerpt:
      "Tổng hợp công thức tính pH cho axit mạnh, bazơ mạnh, axit yếu và bài toán trộn dung dịch.",
    content: PH_CALCULATION,
    status: "published",
    categorySlug: "hoa-hoc-12",
  },
  {
    title: "Bảo toàn electron: giải nhanh bài toán kim loại tác dụng với axit",
    slug: "bao-toan-electron-giai-nhanh-kim-loai-tac-dung-axit",
    excerpt:
      "Phương pháp bảo toàn electron kèm bảng bán phản ứng và các ví dụ với Al, Fe trong HNO3, H2SO4.",
    content: ELECTRON_CONSERVATION,
    status: "published",
    categorySlug: "hoa-hoc-12",
  },
  {
    title: "8 lỗi sai thường gặp khi ôn thi Hóa học và cách tránh",
    slug: "8-loi-sai-thuong-gap-khi-on-thi-hoa-hoc",
    excerpt:
      "Những nhầm lẫn quen thuộc về số oxi hóa, tỉ lệ CO2 – kiềm, chất dư... và cách lập sổ lỗi sai.",
    content: CHEM_COMMON_MISTAKES,
    status: "published",
    categorySlug: "hoa-hoc-12",
  },
];
