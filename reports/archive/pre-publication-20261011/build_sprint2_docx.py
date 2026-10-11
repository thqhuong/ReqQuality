from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor


OUTPUT = Path(__file__).resolve().parent / "Nhom05_20260927.docx"
FONT_NAME = "Times New Roman"


def set_run_font(run, size=13, bold=False, italic=False):
    run.font.name = FONT_NAME
    run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), FONT_NAME)
    run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), FONT_NAME)
    run._element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), FONT_NAME)
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = RGBColor(0, 0, 0)


def add_labeled_line(document, label, value):
    paragraph = document.add_paragraph()
    paragraph.paragraph_format.space_after = Pt(1)
    paragraph.paragraph_format.line_spacing = 1.0
    label_run = paragraph.add_run(f"{label}: ")
    set_run_font(label_run, bold=True)
    value_run = paragraph.add_run(value)
    set_run_font(value_run)


def add_heading(document, text):
    paragraph = document.add_paragraph()
    paragraph.paragraph_format.space_before = Pt(8)
    paragraph.paragraph_format.space_after = Pt(3)
    paragraph.paragraph_format.keep_with_next = True
    run = paragraph.add_run(text)
    set_run_font(run, size=13, bold=True)


def add_body(document, text, space_after=4):
    paragraph = document.add_paragraph()
    paragraph.paragraph_format.space_after = Pt(space_after)
    paragraph.paragraph_format.line_spacing = 1.15
    run = paragraph.add_run(text)
    set_run_font(run)


def add_bullet(document, label, text):
    paragraph = document.add_paragraph(style="List Bullet")
    paragraph.paragraph_format.left_indent = Cm(0.7)
    paragraph.paragraph_format.first_line_indent = Cm(-0.35)
    paragraph.paragraph_format.space_after = Pt(2)
    paragraph.paragraph_format.line_spacing = 1.1
    label_run = paragraph.add_run(f"{label}: ")
    set_run_font(label_run, bold=True)
    text_run = paragraph.add_run(text)
    set_run_font(text_run)


def build_document():
    document = Document()
    section = document.sections[0]
    section.top_margin = Cm(1.8)
    section.bottom_margin = Cm(1.8)
    section.left_margin = Cm(2.2)
    section.right_margin = Cm(2.0)

    normal_style = document.styles["Normal"]
    normal_style.font.name = FONT_NAME
    normal_style._element.rPr.rFonts.set(qn("w:ascii"), FONT_NAME)
    normal_style._element.rPr.rFonts.set(qn("w:hAnsi"), FONT_NAME)
    normal_style._element.rPr.rFonts.set(qn("w:eastAsia"), FONT_NAME)
    normal_style.font.size = Pt(13)
    normal_style.font.color.rgb = RGBColor(0, 0, 0)

    document.core_properties.title = "Báo cáo tiến độ Đồ án 1 Sprint 2"
    document.core_properties.author = "Nhóm 05"
    document.core_properties.last_modified_by = "Nhóm 05"
    document.core_properties.subject = "Báo cáo tiến độ môn SE121"

    title = document.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title.paragraph_format.space_after = Pt(8)
    title_run = title.add_run("BÁO CÁO TIẾN ĐỘ ĐỒ ÁN 1")
    set_run_font(title_run, size=15, bold=True)

    add_labeled_line(document, "Môn học", "Đồ án 1 (SE121)")
    add_labeled_line(document, "Đề tài", "Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm")
    add_labeled_line(document, "Giảng viên hướng dẫn", "ThS. Võ Tuấn Kiệt")
    add_labeled_line(document, "Nhóm", "Nhóm 05")
    add_labeled_line(document, "Thành viên", "Trần Hữu Quốc Hướng (24520644), Nguyễn Lê Đức Huy (24520680)")
    add_labeled_line(document, "Kỳ báo cáo", "Sprint 2, từ 21/09/2026 đến 27/09/2026")
    add_labeled_line(document, "Ngày báo cáo", "27/09/2026")

    add_heading(document, "1. Kết quả thực hiện")
    add_body(document, "Nhóm đã hoàn thành các nội dung của Sprint 2 sớm hơn kế hoạch 7 ngày.")
    add_bullet(document, "Trần Hữu Quốc Hướng", "Hoàn thiện User Story, Acceptance Criteria, đặc tả Use Case và Domain Model cho các chức năng chính của hệ thống.")
    add_bullet(document, "Nguyễn Lê Đức Huy", "Hoàn thiện ERD, từ điển dữ liệu, luồng Test Plan - Test Case - Test Execution - Defect và ma trận truy vết.")
    add_bullet(document, "Cả nhóm", "Rà soát chéo các tài liệu, thống nhất thuật ngữ, vai trò và quan hệ dữ liệu để làm cơ sở cho giai đoạn phát triển.")

    add_heading(document, "2. Kế hoạch tiếp theo")
    add_body(document, "Sprint 3 được thực hiện từ 28/09/2026 đến 11/10/2026.")
    add_bullet(document, "Trần Hữu Quốc Hướng", "Phụ trách giao diện đăng nhập, quản lý dự án, thành viên và Product Backlog.")
    add_bullet(document, "Nguyễn Lê Đức Huy", "Phụ trách cơ sở dữ liệu, xác thực JWT, phân quyền và API quản lý dự án, thành viên.")
    add_bullet(document, "Cả nhóm", "Tích hợp frontend với backend, kiểm thử luồng chính và review chéo kết quả.")

    add_heading(document, "3. Khó khăn và vướng mắc")
    add_body(document, "Hiện tại nhóm chưa gặp khó khăn lớn. Đề cương đã được giảng viên hướng dẫn duyệt và không có yêu cầu điều chỉnh thêm.")

    signature = document.add_paragraph()
    signature.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    signature.paragraph_format.space_before = Pt(8)
    signature.paragraph_format.space_after = Pt(0)
    run = signature.add_run("Đại diện Nhóm 05")
    set_run_font(run, bold=True)

    name = document.add_paragraph()
    name.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    name.paragraph_format.space_after = Pt(0)
    run = name.add_run("Trần Hữu Quốc Hướng - Trưởng nhóm")
    set_run_font(run)

    document.save(OUTPUT)
    print(OUTPUT.name)


if __name__ == "__main__":
    build_document()
