"""Build the Sprint 5 report from the immutable submitted layout."""
from copy import deepcopy
from pathlib import Path
import docx

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "submitted (important)/my_version_27-9.docx"
OUTPUT = ROOT / "Nhom05_20261122.docx"
CONTENT = {
    0: "BÁO CÁO TIẾN ĐỘ ĐỒ ÁN 1 (22/11/2026)",
    4: "Ngày báo cáo: 22/11/2026",
    6: "Quốc Hướng: Hoàn thiện giao diện Test Plan, Test Case và Test Execution; rà soát liên kết Requirement - Test Case theo baseline. Tích hợp mã nguồn lên nhánh chính và khóa cố định phiên bản công nghệ để ổn định môi trường.",
    7: "Đức Huy: Hoàn thiện phân hệ Defect/Bug Tracking, liên kết Test Case - Bug và dữ liệu kiểm thử. Kiểm chứng nền tảng backend trên PostgreSQL, xử lý toàn bộ cảnh báo bảo mật production và kiểm thử thành công Docker runtime cùng E2E.",
    8: "Cả hai: Review chéo và đồng bộ mã nguồn ổn định lên nhánh chính; kiểm thử thông suốt luồng chính từ yêu cầu, ca kiểm thử, ghi nhận lỗi đến retest và tiếp tục cập nhật nhật ký prompt.",
    10: "Quốc Hướng: Trong Sprint 6 (23/11 - 06/12), hoàn tất bộ Prompt Engineering trước 24/11; hoàn thiện tích hợp luồng lõi, Dashboard chất lượng, Thông báo, Export báo cáo và bản thảo báo cáo trước 01/12.",
    11: "Đức Huy: Hoàn thiện trường hợp biên luồng retest, bổ sung PostgreSQL integration và coverage trên CI; thực hiện kiểm thử tích hợp tổng thể, tổng hợp chỉ số chất lượng và chuẩn bị nội dung báo cáo.",
    12: "Cả hai: Review chéo các chức năng hoàn thiện, kiểm tra ma trận truy vết và chuẩn bị phương án triển khai demo trên Vercel, Render và Supabase.",
    14: "Pipeline CI hiện chưa tự chạy PostgreSQL integration và đo coverage; đồng thời một trường hợp biên của bước chọn test xác minh khi retest đang được hoàn thiện đầu Sprint 6. Nhìn chung tiến độ nhóm vẫn bám sát kế hoạch đề cương.",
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
(ROOT / "Nhom05_20261122.md").write_text(
    "\n\n".join(p.text for p in document.paragraphs) + "\n",
    encoding="utf-8",
)
print(OUTPUT)
