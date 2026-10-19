# ĐẶC TẢ HOÀN THIỆN 3 MÀN HÌNH FIGMA & HỆ THỐNG THIẾT KẾ (DESIGN SYSTEM)

> **Đặc tả thiết kế lịch sử — phân loại ngày 14/10/2026:** Giữ frame, tokens, ví dụ và checklist của bản thiết kế ban đầu để tham khảo. Dấu `[x]` phía dưới không xác nhận Figma online đã được sửa hoặc hai thành viên đã nghiệm thu. Các đề xuất approve từ DRAFT, major/minor, sửa nháp không tạo version và luồng đổi tiến độ đã khác hợp đồng hiện có; dùng [User Story v2](../srs/USER_STORIES_DETAILED.md), [API](IMPLEMENTED_API.md) và [mô hình hiện hành](IMPLEMENTATION_MODEL.md). UI triển khai được thiết kế trực tiếp trong React theo [kế hoạch cải tổ](../REQQUALITY_IMPLEMENTATION_PLAN.md); đợt đồng bộ này không mở lại Figma.

## DỰ ÁN REQQUALITY — SE121 (NHÓM 05)

> **Môn học**: Đồ án 1 (SE121) — STT Đề tài: 119
> **Người thực hiện**: **Trần Hữu Quốc Hướng** (MSSV: `24520644` - Trưởng nhóm)
> **Người nghiệm thu**: **Nguyễn Lê Đức Huy** (MSSV: `24520680` - Đồng phát triển)
> **Tư cách**: Bản đặc tả thiết kế chuẩn bị trong Sprint 2 (28/09/2026 - 11/10/2026). Báo cáo ngày 11/10 đã nộp theo xác nhận ngày 14/10; riêng tài liệu này và Figma chưa có xác nhận nghiệm thu.
> **Tài liệu tham chiếu Figma**: [Untitled — ReqQuality Draft](https://www.figma.com/design/4JT0ugQTzr8pIGg304ik0a/Untitled?node-id=0-1)
> **Các frame chính**: `5:9` (Danh sách yêu cầu), `5:262` (Panel chi tiết yêu cầu), `5:450` (Ma trận truy vết).

---

## 1. TỔNG HỢP VẤN ĐỀ VÀ MỤC TIÊU SỬA ĐỔI

Qua quá trình rà soát trực quan và đối chiếu với yêu cầu nghiệp vụ trong đề cương chính thức (`Noi Dung.md`), nhóm đã xác định 5 khiếm khuyết lớn trên bản draft Figma hiện tại và đặc tả giải pháp khắc phục triệt để như sau:

| STT | Vấn đề phát hiện trên Draft Figma | Hệ quả nghiệp vụ / UX | Giải pháp thiết kế chuẩn hóa |
| :---: | :--- | :--- | :--- |
| **1** | **Panel chi tiết (Frame `5:262`) bị chồng lấn**: Các nhãn trường sát nhau; danh sách lỗi/nội dung dài đè lên vùng nút "Phê duyệt". | Người dùng không thể thao tác phê duyệt; khó phân biệt giữa Mô tả và Acceptance Criteria. | Tách Drawer thành 3 vùng: `Header` cố định, `Body` cuộn độc lập (`overflow-y: auto`) với spacing 16px, `Footer` cố định ở đáy ngăn cách bằng đường kẻ phân cách. |
| **2** | **Bộ lọc "Có lỗi đang mở" (Frame `5:450`) bị sai logic**: Vẫn hiển thị các yêu cầu không có lỗi nào. | Làm nhiễu ma trận truy vết; QA/Dev mất thời gian lọc lại thủ công. | Chuẩn hóa bộ lọc: chỉ hiển thị các Requirement có ít nhất một Defect ở trạng thái mở (`NEW`, `ASSIGNED`, `IN_PROGRESS`, `REOPENED`). Phân biệt bộ đếm "Tổng dự án" và "Kết quả lọc". |
| **3** | **Biểu diễn Coverage 50% gây hiểu nhầm (Frame `5:9`)**: Thanh tiến độ 50% bị nhầm với tỷ lệ 1/2 test pass. | Nhầm lẫn giữa độ bao phủ kiểm thử (Requirement Coverage) và tỷ lệ thành công (Pass Rate). | Bỏ thanh tiến độ đơn điệu; hiển thị rõ 2 trường tách biệt: Số test liên kết (ví dụ `2 tests`) và Kết quả kiểm thử (ví dụ `1/2 Đạt (50% pass)` kèm mini-pill). |
| **4** | **Kết quả kiểm thử chỉ dùng chấm màu**: Thiếu nhãn chữ (Pass/Fail/Blocked). | Vi phạm nguyên tắc tiếp cận (Accessibility), người mù màu hoặc làm việc nhanh khó nhận diện chính xác. | Hiển thị kết hợp Icon + Chữ in đậm + Màu sắc (`PASSED` xanh, `FAILED` đỏ, `BLOCKED` cam, `NOT RUN` xám, `NEEDS REVIEW` vàng). |
| **5** | **Cột bảng và trạng thái chưa đồng bộ với Enum**: Chưa khớp các trạng thái trong Domain Model và điều kiện phê duyệt chưa chặt. | UI cho phép phê duyệt ở mọi trạng thái; gãy tính toàn vẹn khi kết nối backend. | Đồng bộ 6 trạng thái: `DRAFT`, `UNDER_REVIEW`, `APPROVED`, `IN_DEVELOPMENT`, `VERIFIED`, `DEPRECATED`. Nút duyệt chỉ kích hoạt cho vai trò `PROJECT_MANAGER` khi trạng thái là `UNDER_REVIEW`. |

---

## 2. ĐẶC TẢ CHI TIẾT 3 MÀN HÌNH CHUẨN HÓA

### 2.1. Màn hình 1: Danh sách Yêu cầu (Requirements List — Frame `5:9`)

#### Bố cục tổng thể (Layout Structure):
- **Desktop (1440px)**:
  - Sidebar trái cố định (Width: `224px`): Logo ReqQuality, Navigation (Tổng quan, Yêu cầu, Kiểm thử, Lỗi, Ma trận truy vết, Cài đặt dự án).
  - Topbar trên cùng (Height: `64px`): Project Selector dropdown ("ECOMM - Hệ thống thương mại điện tử"), Search toàn cục, Avatar và Tên người dùng ("Trần Hữu Quốc Hướng - PM").
  - Content Area (Padding: `24px`, Background: `#F8FAFC`):
    - Tiêu đề trang: "Danh Sách Yêu Cầu Phần Mềm" (H1, 24px, Semi-bold).
    - Subtitle: "Quản lý Functional, Non-functional Requirements và tiến độ kiểm định chất lượng".
    - Action bar bên phải: Nút Primary "+ Tạo Yêu Cầu Mới" (Icon Plus, Background Blue-600).

#### Thanh tìm kiếm và bộ lọc (Filter Toolbar):
- Ô Input tìm kiếm: "Tìm theo mã (REQ-xxx) hoặc tiêu đề..." kèm icon Search.
- Select Dropdown Phân loại: "Tất cả loại" | `FUNCTIONAL` | `NON_FUNCTIONAL` | `USER_STORY`.
- Select Dropdown Trạng thái: "Tất cả trạng thái" | `DRAFT` | `UNDER_REVIEW` | `APPROVED` | `IN_DEVELOPMENT` | `VERIFIED` | `DEPRECATED`.
- Select Dropdown Độ ưu tiên: "Tất cả ưu tiên" | `HIGH` | `MEDIUM` | `LOW`.
- Select Dropdown Kiểm thử: "Tất cả" | "Đã có test" | "Chưa có test (Orphan)" | "Test cần rà soát".
- Nút "Xóa bộ lọc" (Reset filter) khi có điều kiện lọc đang kích hoạt.

#### Cấu trúc Bảng dữ liệu (Data Table Specifications):
Bảng có border `#E2E8F0`, header nền `#F1F5F9` chữ in hoa nhẹ (12px, font-medium, Slate-500):

| Cột | Độ rộng | Căn lề | Kiểu hiển thị dữ liệu | Ghi chú tương tác |
| :--- | :---: | :---: | :--- | :--- |
| **Mã Yêu Cầu** | `130px` | Trái | Link xanh đậm `#2563EB`, font-mono bold: `REQ-001` | Hover gạch chân; click mở Drawer chi tiết bên phải. |
| **Tiêu Đề** | Tự co giãn | Trái | Text Slate-900 (14px, medium): "Đăng nhập bằng tài khoản Google" | Cắt ngắn (ellipsis) nếu vượt quá 2 dòng, có tooltip đầy đủ. |
| **Phân Loại** | `120px` | Giữa | Badge trung tính: `Chức năng` (Blue-100), `Phi chức năng` (Purple-100), `User Story` (Amber-100) | Định danh rõ loại yêu cầu. |
| **Độ Ưu Tiên** | `100px` | Giữa | Icon mũi tên + Text: 🔴 `Cao` / 🟡 `Trung bình` / ⚪ `Thấp` | Phân cấp trực quan. |
| **Phiên Bản** | `90px` | Giữa | Badge font-mono Slate-100/Slate-700: `v1.1` | Thể hiện version hiện hành. |
| **Kiểm Thử** | `160px` | Trái | **Khắc phục lỗi Coverage**:<br/>- Dòng 1: Badge `2 ca kiểm thử`<br/>- Dòng 2: `1/2 Đạt (50%)` kèm pill xanh/đỏ.<br/>*(Nếu 0 test: Badge cam `Chưa có test`)* | Click vào badge kiểm thử hiển thị danh sách Test Cases liên kết. |
| **Trạng Thái** | `140px` | Giữa | Badge trạng thái theo chuẩn Enum (xem mục Tokens) | `APPROVED`, `IN_DEV`, `VERIFIED`... |
| **Thao Tác** | `80px` | Giữa | Nút "•••" (More Actions) | Dropdown: Sửa, Nhân bản, Đổi trạng thái, Xóa mềm. |

#### Thanh phân trang (Pagination Bar):
- Bên trái: "Hiển thị **1** - **10** trên tổng số **28** yêu cầu".
- Giữa: Dropdown chọn kích thước trang: `10 / trang`, `25 / trang`, `50 / trang`.
- Bên phải: Cụm nút chuyển trang: `[<< Trang đầu]` `[< Trước]` `[1]` `[2]` `[3]` `[Sau >]` `[Trang cuối >>]`. Trạng thái nút đầu tiên disabled khi đang ở trang 1.

---

### 2.2. Màn hình 2: Panel Chi tiết Yêu cầu (Requirement Drawer — Frame `5:262`)

Panel dạng trượt (Side Drawer) xuất hiện từ cạnh phải màn hình, chiều rộng `560px`, có shadow elevation đổ bóng đậm `#000000 15%`, nền sau có lớp phủ bán trong suốt (overlay `bg-black/20`).

#### Phân vùng 3 tầng độc lập (Three-tier Architecture):

```
┌────────────────────────────────────────────────────────┐
│  DRAWER HEADER (Cố định, Height: 72px)                 │
│  REQ-001 (v1.1) • Đăng nhập bằng Google        [X Đóng]│
│  [Badge: APPROVED]  [Badge: HIGH PRIORITY]             │
├────────────────────────────────────────────────────────┤
│  DRAWER BODY (Cuộn độc lập overflow-y: auto)          │
│                                                        │
│  1. THÔNG TIN CHUNG                                    │
│     - Người tạo: Trần Hữu Quốc Hướng                   │
│     - Người phụ trách: Nguyễn Lê Đức Huy               │
│     - Story Points: 5 pts                              │
│                                                        │
│  2. MÔ TẢ YÊU CẦU (Description)                        │
│     Cho phép người dùng sử dụng giao thức OAuth 2.0... │
│                                                        │
│  3. TIÊU CHÍ NGHIỆM THU (Acceptance Criteria)          │
│     [Gherkin / Checkbox list]                          │
│     ✓ Khi nhấn nút "Đăng nhập Google" phải mở popup... │
│     ✓ Trả về JWT Access Token hợp lệ thời hạn 1h...    │
│                                                        │
│  4. LỊCH SỬ PHIÊN BẢN (Version Timeline)               │
│     • v1.1 (Hiện hành): Bổ sung bảo mật 2 lớp (2FA)... │
│     • v1.0 (20/09/2026): Khởi tạo yêu cầu ban đầu      │
│                                                        │
│  5. KIỂM THỬ LIÊN KẾT (Linked Test Cases - 2)          │
│     • TC-001: Đăng nhập tài khoản hợp lệ    [🟢 PASSED]│
│     • TC-002: Từ chối quyền cấp email       [🔴 FAILED]│
│                                                        │
│  6. BÁO CÁO LỖI LIÊN QUAN (Linked Defects - 1)         │
│     • BUG-001: Lỗi crash khi email có dấu cộng [ASSIGN]│
│                                                        │
├────────────────────────────────────────────────────────┤
│  DRAWER FOOTER (Cố định ở đáy, Height: 64px, Border-T) │
│  [Chỉnh Sửa / Tạo Version Mới]  [Phê Duyệt]   [Đóng]   │
└────────────────────────────────────────────────────────┘
```

#### Quy tắc tương tác và phân quyền trên Drawer:
1. **Nút "Phê Duyệt" (Approve)**:
   - Chỉ hiển thị và kích hoạt khi: Người dùng có vai trò `PROJECT_MANAGER` trong dự án và Requirement đang ở trạng thái `UNDER_REVIEW` (hoặc `DRAFT`).
   - Nếu Requirement đã là `APPROVED` hoặc `VERIFIED`: Nút chuyển thành trạng thái "Đã Phê Duyệt" (Disabled, icon Check).
   - Nếu người dùng là `DEVELOPER` hoặc `TESTER`: Nút bị ẩn hoàn toàn để tránh thao tác sai quyền.
2. **Nút "Chỉnh Sửa / Nâng Phiên Bản"**:
   - Khi Requirement ở trạng thái `DRAFT`: Mở form sửa trực tiếp không tăng phiên bản.
   - Khi Requirement đã `APPROVED`: Mở modal "Nâng Phiên Bản Yêu Cầu" (chọn `Minor: v1.1` hoặc `Major: v2.0`, bắt buộc nhập Lý do thay đổi).
3. **Cảnh báo thay đổi chưa lưu (Unsaved Changes Guard)**:
   - Nếu người dùng đang sửa nội dung mà bấm `[X]` hoặc click ra ngoài overlay: Hiển thị dialog xác nhận: *"Bạn có thay đổi chưa lưu. Bạn có chắc chắn muốn thoát?"* với 2 lựa chọn: `Hủy bỏ` và `Rời khỏi không lưu`.

---

### 2.3. Màn hình 3: Ma trận Truy vết (Traceability Matrix — Frame `5:450`)

Màn hình trọng tâm của Đồ án 1, thể hiện chuỗi liên kết khép kín:
$$\text{Requirement} \longrightarrow \text{Test Cases} \longrightarrow \text{Defects}$$

#### Bố cục và Thanh công cụ:
- Tiêu đề: "Ma Trận Truy Vết Chất Lượng (Traceability Matrix)".
- **Thẻ thống kê nhanh (KPI Mini-cards)**:
  - Tổng số yêu cầu: `28`
  - Yêu cầu đã bao phủ kiểm thử: `24/28 (85.7% Coverage)`
  - Yêu cầu mồ côi (Chưa có test): `4 (Cảnh báo cam)`
  - Ca kiểm thử cần rà soát lại: `3 (Cảnh báo vàng)`
  - Yêu cầu đang có lỗi mở: `5 (Cảnh báo đỏ)`
- **Bộ lọc ma trận (Khắc phục triệt để lỗi lọc sai)**:
  - Filter Switchers / Tabs:
    - `Tất cả yêu cầu` (Hiển thị đầy đủ).
    - `Chưa có test (Orphan)`: Chỉ lọc các Requirement chưa có bất kỳ liên kết Test Case nào.
    - `Cần rà soát test (Needs Review)`: Chỉ lọc các Requirement mà Test Case liên kết có cờ `needsReview = true` (do Requirement đã nâng version).
    - `Có lỗi đang mở (Open Defects)`: **Đảm bảo chỉ lọc các Requirement có liên kết với Defect ở trạng thái khác `CLOSED` và `REJECTED`**.

#### Cấu trúc Lưới dữ liệu Ma trận (Matrix Grid):
Bảng có tính năng **Cố định cột đầu tiên (Sticky Column 1)** khi người dùng cuộn ngang sang phải:

```
┌───────────────┬─────────────┬─────────────────────────────────┬────────────────────────────────┐
│ Yêu Cầu (Req) │ Phiên Bản   │ Ca Kiểm Thử & Kết Quả           │ Báo Cáo Lỗi Đang Mở (Defects)  │
│ (Cố định cột) │             │ (Hiển thị nhãn có chữ + Icon)   │ (Mã, Tiêu đề, Severity)        │
├───────────────┼─────────────┼─────────────────────────────────┼────────────────────────────────┤
│ REQ-001       │ v1.1        │ • TC-001: Đăng nhập đúng        │ Không có lỗi mở                │
│ Đăng nhập     │ [APPROVED]  │   [🟢 PASSED]                   │                                │
│ Google        │             │ • TC-002: Sai mã xác thực       │                                │
│               │             │   [🔴 FAILED]                   │ • BUG-001: Lỗi timeout 500     │
│               │             │                                 │   [CRITICAL] [ASSIGNED]        │
├───────────────┼─────────────┼─────────────────────────────────┼────────────────────────────────┤
│ REQ-002       │ v1.2        │ • TC-003: Áp mã giảm giá 10%    │ Không có lỗi mở                │
│ Áp dụng       │ [APPROVED]  │   [🟡 NEEDS REVIEW]             │                                │
│ Voucher       │             │ • TC-004: Áp mã hết hạn         │                                │
│               │             │   [🟡 NEEDS REVIEW]             │                                │
├───────────────┼─────────────┼─────────────────────────────────┼────────────────────────────────┤
│ REQ-003       │ v1.0        │ ⚠️ Chưa có ca kiểm thử liên kết │ Không có                       │
│ Xuất file PDF │ [DRAFT]     │ [🟠 YÊU CẦU MỒ CÔI (ORPHAN)]    │                                │
└───────────────┴─────────────┴─────────────────────────────────┴────────────────────────────────┘
```

#### Tương tác nhanh trên ma trận:
- Click vào mã `REQ-xxx`: Mở Panel chi tiết yêu cầu bên phải mà không làm mất trạng thái lọc.
- Click vào mã `TC-xxx`: Mở Popup tóm tắt ca kiểm thử kèm kết quả chạy gần nhất.
- Click vào mã `BUG-xxx`: Mở Popup thông tin chi tiết lỗi, người phụ trách và nút chuyển sang màn hình Defect Board.

---

## 3. HỆ THỐNG DESIGN TOKENS & THIẾT KẾ GIAO DIỆN

### 3.1. Bảng màu chuẩn (Color Palette)

Hệ thống sử dụng bảng màu Tailwind Slate/Neutral hiện đại, loại bỏ màu sắc lòe loẹt, tập trung vào khả năng đọc dữ liệu kỹ thuật:

```css
:root {
  /* Nền tảng & Khung chứa */
  --bg-app: #F8FAFC;        /* Slate-50: Nền toàn trang */
  --bg-surface: #FFFFFF;    /* Trắng tinh: Card, Panel, Table */
  --border-subtle: #E2E8F0; /* Slate-200: Đường viền bảng, divider */
  --border-strong: #CBD5E1; /* Slate-300: Viền input, viền hover */

  /* Chữ viết (Typography Colors) */
  --text-primary: #0F172A;   /* Slate-900: Tiêu đề chính, mã code */
  --text-secondary: #475569; /* Slate-600: Nội dung mô tả, nhãn phụ */
  --text-muted: #94A3B8;     /* Slate-400: Placeholder, meta thời gian */

  /* Màu chủ đạo (Primary Accent) */
  --primary-50: #EFF6FF;
  --primary-600: #2563EB;   /* Blue-600: Nút chính, tab đang chọn, link */
  --primary-700: #1D4ED8;   /* Blue-700: Hover nút chính */

  /* Màu trạng thái chất lượng (Semantic Status Colors) */
  --success-bg: #ECFDF5;
  --success-text: #065F46;
  --success-border: #A7F3D0; /* Emerald: PASSED, APPROVED, VERIFIED */

  --warning-bg: #FFFBEB;
  --warning-text: #92400E;
  --warning-border: #FDE68A; /* Amber: NEEDS_REVIEW, BLOCKED, UNDER_REVIEW */

  --danger-bg: #FEF2F2;
  --danger-text: #991B1B;
  --danger-border: #FECACA;  /* Red/Rose: FAILED, CRITICAL BUG, AT_RISK */

  --orphan-bg: #FFF7ED;
  --orphan-text: #C2410C;
  --orphan-border: #FFEDD5;  /* Orange: Yêu cầu mồ côi (Chưa có test) */
}
```

### 3.2. Kiểu chữ & Cấp bậc Typography
- **Font chữ chính**: `Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.
- **Font cho mã kỹ thuật**: `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` (Dùng cho `REQ-001`, `TC-001`, `BUG-001`, `v1.1`).
- **Hierarchy**:
  - `Display / Page Header`: 24px, Font-weight 700 (Bold), Line-height 32px.
  - `Section Title / H2`: 18px, Font-weight 600 (Semi-bold), Line-height 24px.
  - `Card Header / H3`: 16px, Font-weight 600 (Semi-bold), Line-height 22px.
  - `Body text`: 14px, Font-weight 400 (Regular), Line-height 20px.
  - `Caption / Table header / Badge`: 12px, Font-weight 500 (Medium), Line-height 16px.

### 3.3. Quy chuẩn Linh kiện Tái sử dụng (Reusable Component Variants)

1. **Button (Nút bấm)**:
   - `Primary`: Background `#2563EB`, text trắng, padding `8px 16px`, border-radius `6px`, hover `#1D4ED8`. Focus có outline xanh 2px.
   - `Secondary`: Background `#FFFFFF`, border `#CBD5E1`, text `#334155`, hover `#F8FAFC`.
   - `Danger`: Background `#DC2626`, text trắng, hover `#B91C1C` (Dùng cho Xóa, Hủy bỏ).
   - `Ghost / Icon only`: Không viền, padding `6px`, hover nền xám nhạt (Dùng cho nút đóng `X`, nút `•••`).
2. **Status Badge (Huy hiệu trạng thái)**:
   - Kích thước: `Padding: 2px 8px`, `Radius: 9999px` (Pill shape), `Font-size: 12px`, `Font-weight: 500`.
   - Luôn có Icon chấm tròn hoặc Icon dấu kiểm bên trái text.
3. **Form Input & Select**:
   - Height: `38px`, Border `#CBD5E1`, Radius `6px`, Padding `8px 12px`, Font-size `14px`.
   - Trạng thái Focus: Border `#2563EB`, Box-shadow `0 0 0 2px rgba(37, 99, 235, 0.2)`.
   - Trạng thái Error: Border `#DC2626`, Text đỏ báo lỗi dưới chân input.

---

## 4. QUY TẮC ĐÁP ỨNG THIẾT BỊ (RESPONSIVE RULES)

Mặc dù ReqQuality là công cụ chuyên sâu trên máy tính làm việc (Desktop-first), hệ thống thiết kế tuân thủ 3 breakpoint chính để bảo đảm trải nghiệm không bị gãy vỡ:

### 4.1. Màn hình Desktop Tiêu Chuẩn (Viewport $\ge 1440\text{px}$)
- Toàn bộ Sidebar hiển thị cố định ở chiều rộng `224px`.
- Bảng danh sách và ma trận hiển thị đầy đủ tất cả các cột mà không cần cuộn ngang trên màn hình rộng.
- Panel chi tiết (Drawer) chiếm `560px` cạnh phải, đẩy nhẹ hoặc che mờ nhẹ bảng danh sách phía sau.

### 4.2. Màn hình Laptop Nhỏ / Tablet Ngang ($1024\text{px} \le \text{Viewport} < 1440\text{px}$)
- **Sidebar thu gọn**: Tự động co lại thành phiên bản Mini Sidebar (`Width: 68px`), chỉ hiển thị Icons đại diện. Khi hover chuột vào icon sẽ xuất hiện Floating Tooltip hiển thị tên mục.
- **Bảng cuộn ngang thông minh**: Cho phép cuộn ngang (Horizontal scroll) nhưng **bắt buộc cố định cột Mã Yêu Cầu (Sticky Left Column)** để người dùng luôn nắm bắt ngữ cảnh dòng đang xem.
- **Drawer**: Thu hẹp còn `480px` để không che toàn bộ màn hình làm việc.

### 4.3. Màn hình Di động ($< 768\text{px}$, mẫu $390\text{px}$ iPhone 14/15)
- **Quy tắc tuyệt đối**: Không ép cả bảng 8 cột vào chiều rộng điện thoại gây tràn ngang hoặc biến dạng chữ.
- **Chuyển đổi giao diện**:
  - Bảng danh sách yêu cầu chuyển thành **Danh sách thẻ dạng Card (Card Stack View)**. Mỗi card hiển thị: Mã (REQ-001) + Badge trạng thái + Tiêu đề + 2 chỉ số kiểm thử tóm tắt.
  - Thanh Sidebar chuyển thành Menu trượt (Mobile Drawer Menu) mở qua nút Hamburger icon ở Topbar.
  - Panel chi tiết yêu cầu khi mở sẽ hiển thị ở chế độ **Toàn màn hình (Full-screen Modal)** kèm nút Back cố định trên thanh tiêu đề để dễ dàng quay lại.

---

## 5. CHECKLIST NGHIỆM THU THIẾT KẾ CHO SPRINT 3

Bản đặc tả thiết kế này là căn cứ chuẩn mực để triển khai giao diện mã nguồn trong Sprint 3:

- [x] Đã giải quyết triệt để lỗi chồng lấn nội dung và vùng nút phê duyệt trên Drawer chi tiết (`5:262`).
- [x] Đã sửa đổi thuật toán hiển thị bộ lọc "Có lỗi đang mở" trên Ma trận truy vết (`5:450`).
- [x] Đã tách riêng hai chỉ số Coverage và Pass Rate trên từng dòng của Danh sách yêu cầu (`5:9`).
- [x] Đã đưa chữ và icon vào toàn bộ các nhãn kết quả kiểm thử (Pass/Fail/Blocked/Not Run).
- [x] Đã chuẩn hóa toàn bộ Design Tokens (Color, Typography, Spacing, Radius) và bộ quy tắc Responsive cho 1440px, 1024px và 390px.
