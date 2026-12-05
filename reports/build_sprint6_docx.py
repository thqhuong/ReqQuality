"""Build the Sprint 6 report from the immutable submitted layout."""
from copy import deepcopy
from pathlib import Path
import docx

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "submitted (important)/my_version_27-9.docx"
OUTPUT = ROOT / "Nhom05_20261206.docx"
CONTENT = {
    0: "BÁO CÁO TIẾN ĐỘ ĐỒ ÁN 1 (06/12/2026)",
    4: "Ngày báo cáo: 06/12/2026",
    6: "Quốc Hướng: Hoàn tất bộ Prompt Engineering Sprint 1-6 và chốt các quyết định nghiệp vụ nền; nâng cấp giao diện làm việc, hoàn thiện Dashboard (hiển thị độ bao phủ baseline), bộ lọc thông báo chưa đọc, xuất báo cáo CSV/HTML và biên tập bản thảo Báo cáo Đồ án 1 (Chương 1-4, 6).",
    7: "Đức Huy: Hoàn thiện kiểm chứng ràng buộc thứ tự retest sau RESOLVED, cổng CI PostgreSQL bắt buộc kèm zero-skip coverage >= 70%, bộ kiểm chứng Requirement-Test Case theo baseline và biên tập phần CSDL, bảo mật, SQA cho bản thảo Báo cáo Đồ án 1.",
    8: "Cả hai: Review chéo và hợp nhất ổn định các phân hệ Sprint 6 lên develop và main (138/138 test backend đạt 98,92% lines; 147/147 test frontend đạt 93,77% lines; Docker E2E qua Nginx đạt yêu cầu), chuẩn bị sẵn cấu hình triển khai cloud cho Sprint 7.",
    10: "Quốc Hướng: Trong Sprint 7 (07/12 - 20/12), triển khai môi trường demo trực tuyến trên Vercel, Render và Supabase trước 08/12; hoàn thiện tài liệu hướng dẫn sử dụng, slide bảo vệ, video thuyết minh và Báo cáo tiến độ Đợt 7.",
    11: "Đức Huy: Hoàn tất tổng hợp chỉ số SQA cuối Sprint 6; thực hiện kiểm thử chấp nhận UAT đủ 3 vai trò trên môi trường demo trực tuyến, xử lý lỗi phát sinh và hoàn thiện kịch bản demo dự phòng local/Docker.",
    12: "Cả hai: Diễn tập kịch bản demo khép kín từ yêu cầu đến kiểm thử và theo dõi lỗi, rà soát ma trận truy vết và hoàn thiện Báo cáo tổng kết Đồ án 1 phục vụ nghiệm thu Sprint 8.",
    14: "Nhóm đang hoàn tất bước tổng hợp bảng chỉ số kiểm thử cuối Sprint 6 và chuẩn bị kiểm tra cấu hình kết nối PostgreSQL session mode cùng cold-start trên gói miễn phí Render/Supabase ở đầu Sprint 7; tiến độ chung bám sát kế hoạch đề cương.",
}

document = docx.Document(SOURCE)
for index, text in CONTENT.items():
    paragraph = document.paragraphs[index]
    if index in (0, 4, 14):
        paragraph.runs[0].text = text
        for run in paragraph.runs[1:]:
            run.text = ""
    else:
        body_properties = deepcopy(paragraph.runs[-1]._r.rPr)
        label_properties = deepcopy(paragraph.runs[0]._r.rPr)
        for run in list(paragraph.runs):
            paragraph._p.remove(run._r)
        title, body = text.split(": ", 1)
        label = paragraph.add_run(title + ": ")
        if label_properties is not None:
            label._r.insert(0, label_properties)
        value = paragraph.add_run(body)
        if body_properties is not None:
            value._r.insert(0, body_properties)

document.save(OUTPUT)
(ROOT / "Nhom05_20261206.md").write_text(
    "\n\n".join(p.text for p in document.paragraphs) + "\n",
    encoding="utf-8",
)
print(OUTPUT)
