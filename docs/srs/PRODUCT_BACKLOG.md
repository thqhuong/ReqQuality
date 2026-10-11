# Product Backlog ReqQuality

> Mã tài liệu: DOC-BACKLOG-01 · Phiên bản: 2.0 · Ngày rà soát: 10/10/2026.
> Nhóm 05 — SE121 · Sprint 2: 28/09–11/10/2026.
> **Trạng thái: Bản phân tích đã được AI rà soát, chờ hai thành viên xác nhận.**

Quốc Hướng là trưởng nhóm và phụ trách yêu cầu/frontend; Đức Huy phụ trách dữ liệu/backend/SQA. Bảng này giữ 25 ID và ước lượng hiện có, chỉnh cách diễn đạt theo [phạm vi chính thức](../../Noi%20Dung.md), [phụ lục SRS](IMPLEMENTATION_AMENDMENT.md) và [mô hình hiện hành](../architecture/IMPLEMENTATION_MODEL.md). Bản cũ nằm trong [archive](../archive/sprint2-pre-review-20261010/srs/PRODUCT_BACKLOG.md).

Ưu tiên Must/Should thể hiện nhu cầu; SP là ước lượng độ phức tạp theo Fibonacci. Không dùng SP, sự tồn tại file hoặc mã nguồn để suy ra phần trăm hoàn thành. AC chi tiết tại [USER_STORIES_DETAILED.md](USER_STORIES_DETAILED.md); Use Case và mapping tại [USE_CASE_SPECIFICATIONS.md](USE_CASE_SPECIFICATIONS.md). Hai thành viên chưa được ghi nhận đã review bộ tài liệu này.

## 1. Phân rã sản phẩm

```mermaid
flowchart TD
    ROOT["ReqQuality — Requirement → Test Case → Bug"]
    ROOT --> E1["EPIC-01: Dự án và thành viên"]
    ROOT --> E2["EPIC-02: Yêu cầu và phiên bản"]
    ROOT --> E3["EPIC-03: Kế hoạch và ca kiểm thử"]
    ROOT --> E4["EPIC-04: Execution và lỗi"]
    ROOT --> E5["EPIC-05: Truy vết"]
    ROOT --> E6["EPIC-06: Chỉ số và báo cáo"]
```

## 2. Backlog và đầu ra phân tích

Tất cả dòng dưới đây có trạng thái **AC đã được AI soạn/rà soát, chờ nhóm xác nhận**. Chúng không phải danh sách chức năng đã nghiệm thu.

| ID | Nhu cầu | Actor | SP | Ưu tiên | Phụ trách chính | Use Case |
| --- | --- | --- | ---: | --- | --- | --- |
| US-01 | Đăng ký/đăng nhập; JWT nhận diện người dùng | Người dùng | 3 | Must | Đức Huy | UC-09 |
| US-02 | Tạo dự án và quản lý metadata | Người dùng xác thực / PM | 3 | Must | Quốc Hướng | UC-01 |
| US-03 | Thêm tài khoản đã đăng ký, đổi/gỡ membership; giữ PM cuối cùng | PM | 5 | Must | Quốc Hướng | UC-13 |
| US-04 | Xem danh tính và chuyển dự án đúng dữ liệu/quyền | Mọi thành viên | 2 | Should | Quốc Hướng | UC-10 |
| US-05 | Tạo FR/NFR/User Story, AC riêng, snapshot đầu | PM/Developer | 5 | Must | Quốc Hướng | UC-02 |
| US-06 | Tìm kiếm/lọc/phân trang Requirement; backlog theo USER_STORY | Mọi thành viên | 3 | Must | Quốc Hướng | UC-02 |
| US-07 | Gửi duyệt và PM approve đúng revision/baseline | PM/Developer gửi; PM duyệt | 3 | Must | Quốc Hướng | UC-02 |
| US-08 | Lưu snapshot v1/v2…; nháp không đổi baseline | PM; Developer sửa DRAFT | 8 | Must | Quốc Hướng | UC-02 |
| US-09 | Xem nội dung/lý do/lịch sử snapshot và baseline | Mọi thành viên | 5 | Should | Quốc Hướng | UC-02 |
| US-10 | Lập Test Plan: mục tiêu, phạm vi, entry/exit, môi trường, test | Tester | 3 | Must | Đức Huy | UC-14 |
| US-11 | Tạo/sửa ca kiểm thử; giữ lịch sử execution khi revision đổi | Tester | 5 | Must | Đức Huy | UC-04 |
| US-12 | Link/unlink TestCase với nhiều baseline; cặp link duy nhất | Tester | 5 | Must | Đức Huy | UC-04 |
| US-13 | Tra cứu/lọc thư viện ca kiểm thử theo plan/status/priority/review | Mọi thành viên xem; Tester sửa | 3 | Should | Đức Huy | UC-04 |
| US-14 | Ghi execution bất biến theo revision test và tập baseline | Tester | 5 | Must | Đức Huy | UC-05 |
| US-15 | Tạo lỗi EXECUTION từ FAILED hoặc MANUAL với baseline | Tester | 5 | Must | Đức Huy | UC-06 |
| US-16 | PM phân công/reject; Developer được giao start/resolve | PM/Developer | 5 | Must | Đức Huy | UC-06 |
| US-17 | Chọn target xác minh, retest mới và đóng/mở lại lỗi | Tester | 5 | Must | Đức Huy | UC-11 |
| US-18 | Danh sách lỗi, lọc, chi tiết nguồn và lịch sử | Mọi thành viên | 5 | Should | Đức Huy | UC-06 |
| US-19 | Ma trận Requirement → Test Case → Bug, hiện hành và lịch sử | Mọi thành viên | 8 | Must | Quốc Hướng và Đức Huy | UC-07 |
| US-20 | Nhận diện requirement hoạt động chưa có test | Mọi thành viên; PM/Tester điều phối | 3 | Must | Quốc Hướng | UC-07 |
| US-21 | NEEDS_REVIEW khi baseline đổi; review từng link; thông báo | Tester; PM duyệt baseline | 5 | Must | Quốc Hướng | UC-03, UC-12 |
| US-22 | Truy ngược lỗi về execution/version lúc phát hiện | Mọi thành viên | 3 | Should | Đức Huy | UC-07 |
| US-23 | Dashboard coverage/pass rate/tiến độ; null khi mẫu số 0 | Mọi thành viên | 5 | Must | Quốc Hướng | UC-08 |
| US-24 | Phân bố đủ 5 severity, phân biệt priority và trạng thái lỗi | Mọi thành viên | 3 | Should | Quốc Hướng | UC-08 |
| US-25 | CSV theo bộ lọc, HTML/in PDF để hỗ trợ báo cáo | Mọi thành viên; PM tổng hợp báo cáo học phần | 5 | Must | Quốc Hướng | UC-15 |

## 3. Tổng nỗ lực và phân công

| Phạm vi | Số Story | SP |
| --- | ---: | ---: |
| Must | 19 | 89 |
| Should | 6 | 21 |
| Tổng | 25 | 110 |
| Quốc Hướng phụ trách chính | 13 | 55 |
| Đức Huy phụ trách chính | 11 | 47 |
| Phối hợp US-19 | 1 | 8 |

Tổng 110 SP được cộng từ từng dòng, sửa sai số 114 SP/25 SP Should ở bản lịch sử. Không tăng phạm vi để khớp số tổng cũ. Ước lượng vẫn cần hai thành viên xác nhận lại; review chéo và tổng hợp báo cáo là việc chung, không quy thành số Story riêng.

## 4. Trọng tâm Sprint 2 và hai tuần kế tiếp

| Mốc | Quốc Hướng — trưởng nhóm | Đức Huy | Đầu ra chung |
| --- | --- | --- | --- |
| Trước khi chốt báo cáo 11/10 | Rà soát Story/Use Case, vai trò, Project/Requirement/Version và điểm chưa chốt | Rà soát ERD, Test Plan/Case/Execution/Defect, coverage và bằng chứng retest | Một bộ thuật ngữ/quan hệ/AC nhất quán; hai người xác nhận, ghi rõ hạn chế |
| Sprint 3, 12/10–25/10 | Thiết kế frontend quản lý project/member/backlog, UI PM và ngữ cảnh chuyển dự án | Thiết kế backend/database, JWT/membership và API project/member | Đối chiếu thiết kế với prototype hiện có; kiểm chứng nền tảng theo kế hoạch học phần |

Sprint 2 ghi nhận phân tích và review; phần prototype/mã có sẵn là nguồn tham khảo. Trạng thái runtime và kết quả kiểm thử không được chuyển từ nhật ký 22–24/09 sang kỳ 28/09–11/10 nếu chưa có kiểm chứng mới.

## 5. Quyết định và giới hạn

- Giữ RequirementTestCase nhiều–nhiều, execution snapshot và tập version; không dùng bảng link chứa bộ ba requirement/test/defect.
- Version tăng theo sequence v1/v2…; không UI major/minor trong hợp đồng hiện có.
- PM không có quyền thực thi kiểm thử thay Tester; Developer không duyệt baseline hoặc đóng lỗi. Không dùng role switcher như cơ chế phân quyền.
- US-25 xuất dữ liệu/tổng hợp HTML để hỗ trợ báo cáo; không tự tạo nội dung xác nhận theo mẫu GVHD hoặc tự nộp.
- Thông báo trong ứng dụng được mô tả trong US-16/US-21 và UC-12, không tạo Epic ngoài phạm vi.
- Không AI/RAG, GitHub/GitLab, commit/PR traceability, CI/CD dashboard, static analysis, Quality Gate hoặc microservices trong sản phẩm Đồ án 1. Kiểm thử mã ứng dụng là hoạt động phát triển, không thêm tính năng đo code coverage cho dự án khách hàng.
- Các câu hỏi về người duyệt độc lập, trạng thái tiến độ yêu cầu và hạn chế retest sau RESOLVED được ghi tập trung ở [User Stories, mục 5](USER_STORIES_DETAILED.md).
