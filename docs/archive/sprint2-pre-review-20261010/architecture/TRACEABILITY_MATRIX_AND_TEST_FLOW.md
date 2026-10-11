# MA TRẬN TRUY VẾT & QUY TRÌNH KIỂM THỬ KHÉP KÍN (TRACEABILITY MATRIX & TEST FLOW SPECIFICATION)

> **Cập nhật 22/09/2026:** Quy tắc hiện hành ở [IMPLEMENTATION_MODEL.md](IMPLEMENTATION_MODEL.md). Chỉ baseline mới được duyệt làm link suspect; review và execution độc lập; lỗi thủ công không tăng coverage. Nội dung v1 bên dưới được giữ làm lịch sử.

> **Môn học**: Đồ án 1 (SE121) - Khoa Kỹ thuật Phần mềm, UIT - VNUHCM  
> **Đề tài**: Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm (ReqQuality)  
> **Người thực hiện**: **Nguyễn Lê Đức Huy** (MSSV: `24520680` - Đồng phát triển)  
> **Sprint phụ trách**: Sprint 2 (28/09/2026 - 11/10/2026) · Trạng thái báo cáo: chưa nghiệm thu  
> **Mã tài liệu**: `DOC-ARCH-03` | Phiên bản: `v1.0`

---

## 1. Luồng Nghiệp vụ Kiểm thử Khép kín (End-to-End Test Execution Flow)

Luồng nghiệp vụ cốt lõi của ReqQuality kết nối 4 thực thể chính trong chu trình chất lượng:
$$\text{Test Plan} \longrightarrow \text{Test Case} \longrightarrow \text{Test Execution} \longrightarrow \text{Defect}$$

Biểu đồ tuần tự (Sequence Diagram) mô tả toàn bộ tương tác giữa Tester, Developer và Hệ thống khi một ca kiểm thử thất bại và được khắc phục:

```mermaid
sequenceDiagram
    autonumber
    actor Tester as 🔍 Tester
    actor Dev as 💻 Developer
    participant UI as Giao diện Web (React)
    participant API as Backend (NestJS)
    participant DB as CSDL (PostgreSQL)

    Note over Tester, DB: 1. Thực thi Ca kiểm thử & Ghi nhận Thất bại
    Tester->>UI: Chọn Test Case TC-001 trong Test Plan TP-01
    Tester->>UI: Thực hiện các bước test, phát hiện sai lệch
    Tester->>UI: Ghi nhận kết quả: "FAILED", nhập Actual Result
    UI->>API: POST /api/v1/test-cases/TC-001/executions (status: FAILED)
    API->>DB: INSERT INTO test_executions (status: FAILED)
    DB-->>API: Trả về execution_id
    API-->>UI: 201 Created (Kèm gợi ý tạo Defect)

    Note over Tester, DB: 2. Tự động Mở Defect và Thiết lập Truy vết
    UI->>Tester: Hiển thị Popup "Tạo Lỗi Tức Thì Từ Ca Kiểm Thử Thất Bại"
    Tester->>UI: Xác nhận Severity: CRITICAL, Priority: HIGH
    UI->>API: POST /api/v1/defects (execution_id, req_id: REQ-001, tc_id: TC-001)
    API->>DB: INSERT INTO defects (status: NEW)
    API->>DB: INSERT INTO traceability_links (req_id, tc_id, defect_id, link_type: DEFECT_OF)
    DB-->>API: Bản ghi Defect và TraceabilityLink đã lưu
    API-->>UI: 201 Created (Defect BUG-001 khởi tạo)

    Note over Dev, DB: 3. Lập trình viên Tiếp nhận và Sửa Lỗi
    Dev->>UI: Mở Defect Board, xem BUG-001 được phân công
    Dev->>UI: Chuyển trạng thái sang IN_PROGRESS và sửa mã nguồn
    Dev->>UI: Hoàn thành sửa, chuyển trạng thái sang RESOLVED (nhập ghi chú fix)
    UI->>API: PATCH /api/v1/defects/BUG-001 (status: RESOLVED)
    API->>DB: UPDATE defects SET status = 'RESOLVED'

    Note over Tester, DB: 4. Kiểm thử lại (Retest) và Đóng Lỗi
    Tester->>UI: Xem danh sách lỗi ở trạng thái RESOLVED
    Tester->>UI: Thực hiện lại ca kiểm thử TC-001 trên bản build mới
    Tester->>UI: Ca kiểm thử thành công, chọn "PASSED"
    UI->>API: POST /api/v1/test-cases/TC-001/executions (status: PASSED)
    API->>DB: INSERT INTO test_executions (status: PASSED)
    Tester->>UI: Xác nhận đóng lỗi BUG-001
    UI->>API: PATCH /api/v1/defects/BUG-001 (status: CLOSED)
    API->>DB: UPDATE defects SET status = 'CLOSED', closed_at = NOW()
    API->>DB: UPDATE traceability_links SET status = 'VALID'
    API-->>UI: Hoàn tất chu trình truy vết (Requirement đạt Verified)
```

---

## 2. Kiến trúc Ma trận Truy vết Hai chiều (Bidirectional Traceability Matrix)

### 2.1. Khái niệm Truy vết Thuận và Truy vết Nghịch
- **Truy vết Thuận (Forward Traceability)**: Đi từ Yêu cầu phần mềm $\rightarrow$ Ca kiểm thử $\rightarrow$ Báo cáo lỗi.
  - *Mục đích*: Trả lời câu hỏi: *"Yêu cầu này đã được kiểm thử đầy đủ chưa? Có bao nhiêu ca kiểm thử bao phủ nó? Có lỗi nào đang ngăn cản việc hoàn thành yêu cầu này hay không?"*
- **Truy vết Nghịch (Backward / Reverse Traceability)**: Đi từ Báo cáo lỗi $\rightarrow$ Ca kiểm thử $\rightarrow$ Yêu cầu gốc.
  - *Mục đích*: Trả lời câu hỏi: *"Lỗi nghiêm trọng này sinh ra từ ca kiểm thử nào? Thuộc về yêu cầu chức năng nào? Ai là người viết yêu cầu đó?"*

```mermaid
flowchart LR
    subgraph Forward ["Truy Vết Thuận (Forward Traceability)"]
        direction LR
        REQ1["Requirement (FR/NFR)"] --> TC1["Test Cases"] --> BUG1["Defects"]
    end

    subgraph Backward ["Truy Vết Nghịch (Backward Traceability)"]
        direction RL
        BUG2["Defect (BUG-001)"] --> TC2["Test Case (TC-001)"] --> REQ2["Requirement (REQ-001)"]
    end
```

### 2.2. Bảng Ma trận Mẫu Trực quan (Sample Traceability Matrix Data Grid)

Hệ thống cung cấp giao diện hiển thị ma trận toàn diện theo cấu trúc:

| Mã Yêu Cầu | Phiên Bản | Tiêu Đề Yêu Cầu | Trạng Thái Req | Ca Kiểm Thử Liên Kết | Trạng Thái Test Gần Nhất | Lỗi Phát Sinh Liên Quan | Đánh Giá Tình Trạng |
| :--- | :---: | :--- | :---: | :--- | :---: | :--- | :---: |
| **REQ-001** | `v1.1` | Đăng nhập tài khoản bằng JWT | `APPROVED` | **TC-001**: Đăng nhập mật khẩu đúng<br/>**TC-002**: Đăng nhập sai quá 5 lần | 🟢 `PASSED`<br/>🟢 `PASSED` | *Không có lỗi mở* | 🟢 **ĐÃ ĐẢM BẢO** (Fully Verified) |
| **REQ-002** | `v1.0` | Thêm sản phẩm vào giỏ hàng | `APPROVED` | **TC-003**: Thêm 1 sản phẩm còn hàng<br/>**TC-004**: Thêm vượt quá tồn kho | 🟢 `PASSED`<br/>🔴 `FAILED` | **BUG-001**: Hệ thống không chặn số lượng âm (`CRITICAL` - `ASSIGNED`) | 🔴 **CÓ RỦI RO LỖI** (At Risk) |
| **REQ-003** | `v1.2` | Áp dụng mã giảm giá đơn hàng | `MODIFIED` | **TC-005**: Áp mã giảm 10%<br/>**TC-006**: Áp mã hết hạn | 🟡 `NEEDS_REVIEW`<br/>🟡 `NEEDS_REVIEW` | *Không có* | 🟡 **CẦN RÀ SOÁT TEST** (Stale Tests) |
| **REQ-004** | `v1.0` | Xuất hóa đơn bán lẻ PDF | `DRAFT` | *Chưa có ca kiểm thử* | ⚪ `NOT_RUN` | *Không có* | 🟠 **YÊU CẦU MỒ CÔI** (Orphan Requirement) |

---

## 3. Thuật toán Phân tích Tác động Thay đổi (Impact Analysis Engine)

Khi một yêu cầu thay đổi nội dung và nâng phiên bản (ví dụ từ `v1.0` lên `v1.1`), động cơ phân tích tác động (Impact Analysis Engine) trong ReqQuality thực hiện thuật toán duyệt đồ thị (Graph Traversal) để tìm toàn bộ tập hợp các phần tử bị ảnh hưởng (Impacted Set):

```mermaid
graph TD
    REQ_NEW["Yêu cầu nâng phiên bản mới<br/>(v1.0 -> v1.1)"] --> SEARCH["1. Duyệt bảng TraceabilityLink<br/>Tìm tất cả Test Cases liên kết"]
    SEARCH --> TC_SET["Tập hợp Test Cases {TC-1, TC-2}"]
    
    TC_SET --> ACTION1["2. Cập nhật cờ needs_review = true<br/>trên từng Test Case"]
    TC_SET --> ACTION2["3. Cập nhật status liên kết = 'NEEDS_REVIEW'<br/>trong bảng traceability_links"]
    
    TC_SET --> SEARCH_BUG["4. Quét các Defect đang mở<br/>thuộc về các Test Cases này"]
    SEARCH_BUG --> BUG_SET["Tập hợp Defect liên đới"]
    
    ACTION1 --> NOTIF["5. Gửi thông báo đến Tester phụ trách<br/>Yêu cầu rà soát và retest"]
    ACTION2 --> NOTIF
    BUG_SET --> NOTIF
```

### Mã giả Thuật toán Phân tích Tác động (Impact Analysis Pseudocode):
```typescript
async function performImpactAnalysis(requirementId: string, newVersion: string, modifiedById: string) {
  // 1. Tìm tất cả ca kiểm thử đang liên kết với yêu cầu này
  const links = await prisma.traceabilityLink.findMany({
    where: { requirementId, status: LinkStatus.VALID },
    include: { testCase: true, defect: true }
  });

  const impactedTestCaseIds: string[] = [];
  const impactedDefectIds: string[] = [];

  for (const link of links) {
    impactedTestCaseIds.push(link.testCaseId);
    if (link.defectId && link.defect?.status !== DefectStatus.CLOSED) {
      impactedDefectIds.push(link.defectId);
    }
  }

  // 2. Cập nhật đồng loạt trạng thái liên kết và gắn cờ Test Case
  await prisma.$transaction([
    // Đánh dấu cờ needs_review trên các test cases
    prisma.testCase.updateMany({
      where: { id: { in: impactedTestCaseIds } },
      data: { needsReview: true }
    }),
    // Cập nhật trạng thái liên kết thành NEEDS_REVIEW
    prisma.traceabilityLink.updateMany({
      where: { requirementId },
      data: { status: LinkStatus.NEEDS_REVIEW }
    }),
    // Tạo bản ghi nhật ký kiểm toán (Audit Notification)
    prisma.systemNotification.create({
      data: {
        type: 'REQUIREMENT_VERSION_IMPACT',
        title: `Cảnh báo: Yêu cầu cập nhật lên ${newVersion}`,
        message: `Có ${impactedTestCaseIds.length} ca kiểm thử và ${impactedDefectIds.length} lỗi bị ảnh hưởng cần rà soát lại.`,
        targetRole: ProjectRole.TESTER
      }
    })
  ]);

  return {
    impactedTestCasesCount: impactedTestCaseIds.length,
    impactedDefectsCount: impactedDefectIds.length
  };
}
```

---

## 4. Thuật toán Phát hiện Yêu cầu Mồ côi (Orphan Requirement Detection)

Yêu cầu mồ côi (Orphan Requirement) là yêu cầu đã được đưa vào Product Backlog nhưng chưa có bất kỳ ca kiểm thử nào được thiết kế để bao phủ. Đây là rủi ro lớn nhất dẫn tới việc bỏ sót lỗi khi phát hành.

### Câu lệnh Truy vấn Phát hiện Yêu cầu Mồ côi (SQL / Prisma Query):
```sql
SELECT 
    r.id,
    r.req_code,
    r.title,
    r.priority,
    r.status
FROM requirements r
LEFT JOIN traceability_links tl ON r.id = tl.requirement_id
WHERE r.project_id = :projectId 
  AND r.status IN ('APPROVED', 'IN_DEVELOPMENT')
  AND tl.id IS NULL;
```
Tất cả các bản ghi trả về từ câu truy vấn trên sẽ được hệ thống tự động gắn huy hiệu màu cam `ORPHAN` và hiển thị trong danh sách cảnh báo ưu tiên cao trên Dashboard của Project Manager và Tester.
