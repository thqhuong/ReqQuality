"""Build the Sprint 4 report from the immutable submitted layout."""
from pathlib import Path
from copy import deepcopy
import docx

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "submitted (important)/my_version_27-9.docx"
OUTPUT = ROOT / "Nhom05_20261108.docx"
CONTENT = {
    0: "BÁO CÁO TIẾN ĐỘ ĐỒ ÁN 1 (08/11/2026)",
    4: "Ngày báo cáo: 08/11/2026",
    6: "Quốc Hướng: Hoàn thiện bộ lọc FR/NFR/User Story, lịch sử và so sánh snapshot; sửa lỗi phản hồi phiên cũ và thao tác gỡ người phụ trách, giữ baseline đã duyệt.",
    7: "Đức Huy: Phần Test Plan/Test Case đã có bộ lọc và bảo toàn liên kết lịch sử, được kiểm tra tự động; đang chờ Đức Huy review và xác nhận bàn giao.",
    8: "Kết quả kiểm chứng: Ngày 08/11, nhóm đã chạy 140 test frontend, 109 test backend trên PostgreSQL riêng và 3 kịch bản trình duyệt, tất cả đều đạt; frontend và backend đều build thành công. Phần triển khai đang chờ review chéo.",
    10: "Quốc Hướng: Trong Sprint 5 (09/11 - 22/11), phát triển giao diện Test Execution và rà soát liên kết Requirement - Test Case; phối hợp tích hợp Test Plan/Test Case.",
    11: "Đức Huy: Review phần backend bàn giao; phát triển Defect/Bug Tracking, liên kết Test Case - Bug và chuẩn bị dữ liệu kiểm thử.",
    12: "Cả hai: Review chéo, kiểm thử luồng yêu cầu - thực thi - lỗi và tiếp tục lưu nhật ký prompt để hoàn thiện trước 24/11.",
    14: "CI hiện chưa bắt buộc chạy PostgreSQL integration và coverage. Cần Đức Huy review bản tích hợp và hoàn thiện bằng chứng nghiệm thu; Docker runtime chưa được kiểm chứng trong kỳ này.",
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
(ROOT / "Nhom05_20261108.md").write_text("\n\n".join(p.text for p in document.paragraphs) + "\n", encoding="utf-8")
print(OUTPUT)
