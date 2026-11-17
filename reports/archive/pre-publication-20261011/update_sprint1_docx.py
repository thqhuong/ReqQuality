from pathlib import Path

from docx import Document


ROOT = Path(__file__).resolve().parents[1]
REFERENCE = ROOT / "tmp" / "natural-wording" / "reference.docx"
OUTPUT = ROOT / "reports" / "Nhom05_20260927_natural.docx"


def replace_value(paragraph, value):
    if len(paragraph.runs) < 2:
        raise ValueError(f"Expected label/value runs in: {paragraph.text}")
    paragraph.runs[1].text = value
    for run in paragraph.runs[2:]:
        run.text = ""


def replace_body(paragraph, value):
    if not paragraph.runs:
        raise ValueError("Expected at least one run")
    paragraph.runs[0].text = value
    for run in paragraph.runs[1:]:
        run.text = ""


def replace_bullet(paragraph, value):
    if len(paragraph.runs) < 2:
        raise ValueError(f"Expected label/body runs in: {paragraph.text}")
    paragraph.runs[1].text = value
    for run in paragraph.runs[2:]:
        run.text = ""


def update_report():
    document = Document(REFERENCE)
    paragraphs = document.paragraphs

    if len(paragraphs) != 22:
        raise ValueError(f"Unexpected template paragraph count: {len(paragraphs)}")

    document.core_properties.title = "Báo cáo tiến độ Đồ án 1 Sprint 1"

    replace_value(paragraphs[6], "Sprint 1, từ 14/09/2026 đến 27/09/2026")

    replace_body(paragraphs[8], "1. Những nội dung đã làm trong 2 tuần qua")

    replace_body(
        paragraphs[9],
        "Trong 2 tuần qua, nhóm chủ yếu tìm hiểu đề tài, các kiến thức cần thiết và những công nghệ dự kiến sử dụng. Nhóm chưa bắt đầu thiết kế hay lập trình sản phẩm.",
    )
    replace_bullet(
        paragraphs[10],
        "Tìm hiểu về Requirements Engineering; cùng nhóm xác định bài toán, mục tiêu, phạm vi và danh sách chức năng sơ bộ. Đồng thời tìm hiểu React, TypeScript, Vite và Tailwind CSS để chuẩn bị cho phần frontend.",
    )
    replace_bullet(
        paragraphs[11],
        "Tìm hiểu về SQA, ISO/IEC 25010, Test Plan, Test Case và Defect. Đồng thời tìm hiểu NestJS, PostgreSQL, Prisma, JWT/RBAC và các công cụ kiểm thử để chuẩn bị cho phần backend.",
    )
    replace_bullet(
        paragraphs[12],
        "Trao đổi và thống nhất công nghệ dự kiến gồm React, NestJS và PostgreSQL; tìm hiểu phương án triển khai bằng Vercel, Render, Supabase và Docker/local; hoàn thiện đề cương và đã được thầy duyệt.",
    )

    replace_body(paragraphs[13], "2. Những nội dung sẽ làm trong 2 tuần tới")
    replace_body(paragraphs[14], "Sprint 2 được thực hiện từ 28/09/2026 đến 11/10/2026.")
    replace_bullet(
        paragraphs[15],
        "Bắt đầu xây dựng User Story, Use Case và domain model cho Project, Requirement và Version.",
    )
    replace_bullet(
        paragraphs[16],
        "Bắt đầu xây dựng ERD, mô tả luồng Test Plan - Test Case - Test Execution - Defect và xem lại phần truy vết.",
    )
    replace_bullet(
        paragraphs[17],
        "Cùng xem lại các tài liệu để bảo đảm cách dùng thuật ngữ và các mô hình thống nhất với nhau.",
    )

    replace_body(
        paragraphs[19],
        "Hiện tại nhóm chưa gặp khó khăn đáng kể. Đề cương đã được thầy duyệt và không có yêu cầu chỉnh sửa thêm.",
    )

    document.save(OUTPUT)
    print(OUTPUT.name)


if __name__ == "__main__":
    update_report()
