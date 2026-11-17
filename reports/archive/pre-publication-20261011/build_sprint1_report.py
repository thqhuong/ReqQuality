import os
import sys
sys.stdout.reconfigure(encoding='utf-8')
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def create_report():
    doc = docx.Document()
    
    # ---------------------------------------------------------------------------
    # Page Setup (Chuẩn A4, Margin Học thuật UIT)
    # ---------------------------------------------------------------------------
    section = doc.sections[0]
    section.page_width = Inches(8.27)   # A4 Width: 210mm
    section.page_height = Inches(11.69) # A4 Height: 297mm
    section.top_margin = Inches(0.79)    # ~20mm
    section.bottom_margin = Inches(0.79) # ~20mm
    section.left_margin = Inches(1.0)    # 25.4mm
    section.right_margin = Inches(0.79)  # ~20mm

    # Configure Normal Style
    normal_style = doc.styles['Normal']
    normal_style.font.name = 'Times New Roman'
    normal_style.font.size = Pt(12)
    normal_style.font.color.rgb = RGBColor(0x11, 0x18, 0x27)
    normal_style.paragraph_format.line_spacing = 1.2
    normal_style.paragraph_format.space_after = Pt(4)
    normal_style.paragraph_format.space_before = Pt(0)

    # ---------------------------------------------------------------------------
    # Helper Functions
    # ---------------------------------------------------------------------------
    def set_cell_background(cell, hex_color):
        shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
        cell._tc.get_or_add_tcPr().append(shading)

    def set_cell_padding(cell, top=120, bottom=120, left=180, right=180):
        tcMar = parse_xml(
            f'<w:tcMar {nsdecls("w")}>'
            f'<w:top w:w="{top}" w:type="dxa"/>'
            f'<w:bottom w:w="{bottom}" w:type="dxa"/>'
            f'<w:left w:w="{left}" w:type="dxa"/>'
            f'<w:right w:w="{right}" w:type="dxa"/>'
            f'</w:tcMar>'
        )
        cell._tc.get_or_add_tcPr().append(tcMar)

    def set_table_borders(table, color="CCCCCC", sz="4", val="single"):
        tblPr = table._tbl.tblPr
        borders = parse_xml(
            f'<w:tblBorders {nsdecls("w")}>'
            f'<w:top w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:bottom w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:left w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:right w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:insideH w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:insideV w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'</w:tblBorders>'
        )
        tblPr.append(borders)

    def add_h1(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(14)
        p.paragraph_format.space_after = Pt(5)
        p.paragraph_format.keep_with_next = True
        run = p.add_run(text)
        run.font.name = 'Times New Roman'
        run.font.size = Pt(13)
        run.bold = True
        run.font.color.rgb = RGBColor(0x0F, 0x29, 0x4A) # Dark Academic Blue
        return p

    def add_h2(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.space_after = Pt(3)
        p.paragraph_format.keep_with_next = True
        run = p.add_run(text)
        run.font.name = 'Times New Roman'
        run.font.size = Pt(12)
        run.bold = True
        run.font.color.rgb = RGBColor(0x1E, 0x3A, 0x5F)
        return p

    def add_p(text, bold_prefix=None, italic=False):
        p = doc.add_paragraph()
        p.paragraph_format.line_spacing = 1.2
        p.paragraph_format.space_after = Pt(4)
        if bold_prefix:
            r_pre = p.add_run(bold_prefix)
            r_pre.font.name = 'Times New Roman'
            r_pre.font.size = Pt(12)
            r_pre.bold = True
        run = p.add_run(text)
        run.font.name = 'Times New Roman'
        run.font.size = Pt(12)
        run.italic = italic
        return p

    def add_bullet(text, bold_prefix=None):
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.line_spacing = 1.2
        p.paragraph_format.space_after = Pt(3)
        if bold_prefix:
            r_pre = p.add_run(bold_prefix)
            r_pre.font.name = 'Times New Roman'
            r_pre.font.size = Pt(12)
            r_pre.bold = True
        run = p.add_run(text)
        run.font.name = 'Times New Roman'
        run.font.size = Pt(12)
        return p

    # ---------------------------------------------------------------------------
    # 1. Header Table (Quốc hiệu tiêu ngữ & Thông tin Trường)
    # ---------------------------------------------------------------------------
    t_head = doc.add_table(rows=1, cols=2)
    t_head.alignment = WD_TABLE_ALIGNMENT.CENTER
    t_head.autofit = False
    t_head.columns[0].width = Inches(3.4)
    t_head.columns[1].width = Inches(3.08)

    # Left Cell
    c_left = t_head.cell(0, 0)
    set_cell_padding(c_left, top=0, bottom=60, left=0, right=60)
    p_l = c_left.paragraphs[0]
    p_l.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_l.paragraph_format.line_spacing = 1.15
    p_l.paragraph_format.space_after = Pt(2)
    
    r = p_l.add_run("ĐẠI HỌC QUỐC GIA TP. HỒ CHÍ MINH\n")
    r.font.name = "Times New Roman"
    r.font.size = Pt(9.5)
    
    r = p_l.add_run("TRƯỜNG ĐẠI HỌC CÔNG NGHỆ THÔNG TIN\n")
    r.font.name = "Times New Roman"
    r.font.size = Pt(10)
    r.bold = True
    
    r = p_l.add_run("KHOA KỸ THUẬT PHẦN MỀM\n")
    r.font.name = "Times New Roman"
    r.font.size = Pt(10)
    r.bold = True
    
    r = p_l.add_run("--------------------")
    r.font.name = "Times New Roman"
    r.font.size = Pt(8.5)

    # Right Cell
    c_right = t_head.cell(0, 1)
    set_cell_padding(c_right, top=0, bottom=60, left=60, right=0)
    p_r = c_right.paragraphs[0]
    p_r.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_r.paragraph_format.line_spacing = 1.15
    p_r.paragraph_format.space_after = Pt(2)
    
    r = p_r.add_run("CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\n")
    r.font.name = "Times New Roman"
    r.font.size = Pt(9.5)
    r.bold = True
    
    r = p_r.add_run("Độc lập - Tự do - Hạnh phúc\n")
    r.font.name = "Times New Roman"
    r.font.size = Pt(9.5)
    r.italic = True
    
    r = p_r.add_run("-----------------------")
    r.font.name = "Times New Roman"
    r.font.size = Pt(8.5)

    # No borders for header table
    tblPr = t_head._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="none"/><w:bottom w:val="none"/><w:left w:val="none"/>'
        f'<w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/>'
        f'</w:tblBorders>'
    )
    tblPr.append(borders)

    # Space after header
    p_sp = doc.add_paragraph()
    p_sp.paragraph_format.space_after = Pt(10)

    # ---------------------------------------------------------------------------
    # 2. Main Title
    # ---------------------------------------------------------------------------
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_title.paragraph_format.space_before = Pt(4)
    p_title.paragraph_format.space_after = Pt(2)
    r_title = p_title.add_run("BÁO CÁO TIẾN ĐỘ ĐỒ ÁN 1 (SE121)")
    r_title.font.name = "Times New Roman"
    r_title.font.size = Pt(16)
    r_title.bold = True
    r_title.font.color.rgb = RGBColor(0x0F, 0x29, 0x4A)

    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub.paragraph_format.space_before = Pt(0)
    p_sub.paragraph_format.space_after = Pt(12)
    r_sub = p_sub.add_run("ĐỢT 1 - SPRINT 1 (07/09/2026 – 20/09/2026)")
    r_sub.font.name = "Times New Roman"
    r_sub.font.size = Pt(12.5)
    r_sub.bold = True
    r_sub.font.color.rgb = RGBColor(0x37, 0x41, 0x51)

    # ---------------------------------------------------------------------------
    # 3. Meta Information Box
    # ---------------------------------------------------------------------------
    t_meta = doc.add_table(rows=6, cols=2)
    t_meta.alignment = WD_TABLE_ALIGNMENT.CENTER
    t_meta.autofit = False
    t_meta.columns[0].width = Inches(2.2)
    t_meta.columns[1].width = Inches(4.28)

    meta_data = [
        ("Tên đề tài (STT 119):", "Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm (ReqQuality)"),
        ("Giảng viên hướng dẫn:", "ThS. Võ Tuấn Kiệt (Email: kietvt@uit.edu.vn)"),
        ("Nhóm thực hiện:", "Nhóm 05"),
        ("Sinh viên thực hiện:", "1. Trần Hữu Quốc Hướng - MSSV: 24520644 (Trưởng nhóm)\n2. Nguyễn Lê Đức Huy - MSSV: 24520680 (Đồng phát triển)"),
        ("Kỳ báo cáo & Thời gian:", "Đợt 1 - Sprint 1 (Thời gian thực hiện: 07/09/2026 – 20/09/2026)"),
        ("Ngày nộp báo cáo:", "20/09/2026 (Chủ nhật)")
    ]

    for i, (label, val) in enumerate(meta_data):
        row = t_meta.rows[i]
        c0, c1 = row.cells[0], row.cells[1]
        set_cell_padding(c0, top=60, bottom=60, left=100, right=100)
        set_cell_padding(c1, top=60, bottom=60, left=100, right=100)
        
        # Zebra shading
        if i % 2 == 0:
            set_cell_background(c0, "F8FAFC")
            set_cell_background(c1, "F8FAFC")
            
        p0 = c0.paragraphs[0]
        p0.paragraph_format.line_spacing = 1.15
        p0.paragraph_format.space_after = Pt(1)
        r0 = p0.add_run(label)
        r0.font.name = "Times New Roman"
        r0.font.size = Pt(11)
        r0.bold = True
        r0.font.color.rgb = RGBColor(0x1E, 0x29, 0x3B)

        p1 = c1.paragraphs[0]
        p1.paragraph_format.line_spacing = 1.15
        p1.paragraph_format.space_after = Pt(1)
        r1 = p1.add_run(val)
        r1.font.name = "Times New Roman"
        r1.font.size = Pt(11)
        r1.font.color.rgb = RGBColor(0x33, 0x41, 0x55)

    set_table_borders(t_meta, color="E2E8F0", sz="4")

    # Space after meta
    p_sp2 = doc.add_paragraph()
    p_sp2.paragraph_format.space_after = Pt(8)

    # ---------------------------------------------------------------------------
    # MỤC 1: KẾT QUẢ THỰC HIỆN TRONG 2 TUẦN QUA (SPRINT 1)
    # ---------------------------------------------------------------------------
    add_h1("1. KẾT QUẢ THỰC HIỆN TRONG 2 TUẦN QUA (SPRINT 1: 07/09/2026 – 20/09/2026)")

    add_p(
        "Trong Sprint 1 (07/09/2026 – 20/09/2026), Nhóm 05 đã tập trung vào việc nghiên cứu bài toán nghiệp vụ, "
        "thống nhất đề cương chi tiết với GVHD, xác lập ranh giới phạm vi, thiết lập hạ tầng mã nguồn và xây dựng prototype giao diện ban đầu. "
        "Đồng thời, vào cuối Sprint 1, nhóm đã chủ động thực hiện một buổi tự đánh giá kiến trúc khắt khe nhằm phát hiện các lỗ hổng kỹ thuật "
        "và xác lập kế hoạch cải tổ toàn diện trước khi bước vào giai đoạn phát triển chính thức."
    )

    add_h2("1.1. Công tác đề cương, xác định bài toán và phạm vi đề tài")
    add_bullet(
        " Nghiên cứu sâu về Kỹ nghệ Yêu cầu (Requirements Engineering) và Đảm bảo Chất lượng Phần mềm (SQA). "
        "Đối chiếu các tiêu chuẩn IEEE 830, ISO/IEC/IEEE 29148 cho quản lý yêu cầu và ISO/IEC/IEEE 29119 cho quy trình kiểm thử.",
        bold_prefix="Về cơ sở lý thuyết:"
    )
    add_bullet(
        " Nhóm đã hoàn thành Đề cương chi tiết Đồ án 1 (tài liệu chính thức charter/De Cuong DA1 - Nhom05.docx) "
        "và được GVHD ThS. Võ Tuấn Kiệt thông qua. Hệ thống xác định phục vụ 3 vai trò tác nghiệp chính: "
        "Project Manager (quản lý dự án, thành viên, duyệt baseline yêu cầu), "
        "Developer (tiếp nhận yêu cầu, xử lý lỗi được phân công đến trạng thái RESOLVED), và "
        "Tester (thiết kế ca kiểm thử, thực thi kiểm thử, ghi nhận lỗi và tái kiểm thử - retest).",
        bold_prefix="Đề cương chính thức:"
    )
    add_bullet(
        " Nhóm đã rà soát và phân định ranh giới kỹ thuật nghiêm ngặt theo đúng định hướng của Thầy Kiệt: "
        "Không đưa các tính năng mở rộng của Đồ án 2 (tích hợp GitHub/GitLab, commit/pull request traceability, CI/CD, "
        "code coverage tự động, static analysis, Quality Gate, microservices) và các tính năng AI/LLM/RAG vào phạm vi sản phẩm Đồ án 1. "
        "Trọng tâm của Đồ án 1 được chốt là: thiết kế domain model chuẩn xác và chuỗi truy vết nghiệp vụ hai chiều "
        "Requirement → Test Case → Defect/Bug.",
        bold_prefix="Chốt ranh giới phạm vi:"
    )

    add_h2("1.2. Thiết lập kiến trúc kỹ thuật và hạ tầng phát triển")
    add_bullet(
        " React + TypeScript (triển khai demo trên Vercel) → NestJS REST API (triển khai demo trên Render) "
        "→ PostgreSQL (dịch vụ cơ sở dữ liệu trên Supabase Cloud); Prisma ORM quản lý schema và migration; "
        "sử dụng Docker chạy môi trường nội bộ làm phương án dự phòng khi demo.",
        bold_prefix="Kiến trúc công nghệ đã chốt:"
    )
    add_bullet(
        " Khởi tạo kho lưu trữ GitHub chính thức tại https://github.com/thqhuong/se121-doan1-nhom05. "
        "Thiết lập cấu trúc thư mục chuẩn hóa gồm charter/, docs/ (kiến trúc, SRS, SQA), project/ (frontend, backend, database), "
        "reports/ (báo cáo định kỳ) và presentations/.",
        bold_prefix="Khởi tạo kho mã nguồn:"
    )

    add_h2("1.3. Khởi tạo mã nguồn và xây dựng bản prototype thử nghiệm ban đầu")
    add_bullet(
        " Khởi tạo dự án React 19 với TypeScript, Vite và TailwindCSS. Nhóm đã xây dựng hoàn chỉnh khung giao diện "
        "thử nghiệm cho 5 phân hệ chức năng: Danh sách Yêu cầu (RequirementsListPage), Ma trận Truy vết (TraceabilityMatrixPage), "
        "Quản lý Kiểm thử (TestManagementPage), Bảng Theo dõi Lỗi (DefectsBoardPage) và Chỉ số Chất lượng (QualityMetricsPage).",
        bold_prefix="Phía Frontend:"
    )
    add_bullet(
        " Lệnh build production (npm run build) của frontend đã được biên dịch thành công 100%, "
        "dọn dẹp toàn bộ cảnh báo unused variables (TS6133), đảm bảo mã nguồn sẵn sàng cho việc kết nối API thật.",
        bold_prefix="Đóng gói kiểm thử mã nguồn:"
    )
    add_bullet(
        " Khởi tạo khung ứng dụng NestJS (v11), tích hợp Prisma ORM, khai báo AppModule và thiết kế sơ bộ Prisma Schema "
        "gồm các thực thể User, Project, ProjectMember, Requirement, RequirementVersion, TestPlan, TestCase, TestExecution, Defect và TraceabilityLink.",
        bold_prefix="Phía Backend & CSDL:"
    )

    add_h2("1.4. Đánh giá rà soát kiến trúc cuối Sprint 1 (Internal Technical Review)")
    add_p(
        "Vào ngày 20/09/2026, nhóm đã tiến hành buổi tự đánh giá kiến trúc một cách thực chất và khắt khe. "
        "Nhóm đã thẳng thắn chỉ ra các hạn chế kỹ thuật lớn đang tồn tại trong bản prototype ban đầu, làm cơ sở để tái cấu trúc:"
    )
    add_bullet(
        " Toàn bộ dữ liệu và thao tác trên giao diện hiện tại vẫn đang vận hành cục bộ trên React State (lấy từ mockData.ts). "
        "Ứng dụng chưa có luồng gọi API và lưu trữ dữ liệu thật (persistence) xuống cơ sở dữ liệu. Nhóm xác định không thể tiếp tục "
        "mở rộng trên nền dữ liệu ảo.",
        bold_prefix="1. Vấn đề dữ liệu (State Mirage):"
    )
    add_bullet(
        " Bảng TraceabilityLink ban đầu gom cả 3 thực thể (requirementId, testCaseId, defectId) vào cùng một bản ghi với defectId nullable. "
        "Đây là sai sót về chuẩn hóa dữ liệu: Quan hệ Requirement – TestCase là quan hệ kiểm chứng (Coverage), trong khi Defect phát sinh từ một lượt chạy "
        "thực tế bị thất bại (TestExecution FAILED). Nếu một test fail sinh 3 lỗi, việc nhân bản 3 dòng truy vết sẽ làm sai lệch hoàn toàn thống kê độ bao phủ. "
        "Đồng thời, bảng liên kết cũ chưa gắn với phiên bản yêu cầu (RequirementVersion), làm mất dấu truy vết khi yêu cầu thay đổi nội dung.",
        bold_prefix="2. Lỗ hổng trong mô hình truy vết:"
    )
    add_bullet(
        " Việc đưa 8 đặc tính trừu tượng của chuẩn ISO/IEC 25010 vào giao diện chỉ mang tính hình thức khi hệ thống thực tế chỉ tính được tỷ lệ pass/fail. "
        "Nhóm quyết định bỏ các điểm số giả lập tùy ý, chuyển trọng tâm sang bộ chỉ số SQA thực chiến và kiểm chứng được.",
        bold_prefix="3. Định hình lại mô hình đo lường chất lượng:"
    )
    add_bullet(
        " Nhóm thống nhất không chờ đợi bản vẽ Figma từ bên thứ ba mà thiết kế trực tiếp trong React theo ngôn ngữ giao diện "
        "gọn, rõ, mật độ dữ liệu cao. Mục tiêu tối thượng của Sprint 2 là thông suốt một luồng nghiệp vụ chạy thật từ Frontend → Backend API → Database.",
        bold_prefix="4. Quyết định cải tổ đã chốt:"
    )

    # ---------------------------------------------------------------------------
    # MỤC 2: KẾ HOẠCH CÔNG VIỆC TRONG 2 TUẦN TIẾP THEO (SPRINT 2)
    # ---------------------------------------------------------------------------
    add_h1("2. KẾ HOẠCH CÔNG VIỆC TRONG 2 TUẦN TIẾP THEO (SPRINT 2: 21/09/2026 – 04/10/2026) VÀ LỘ TRÌNH TRIỂN KHAI")

    add_p(
        "Trong Sprint 2 (21/09/2026 – 04/10/2026), nhóm chính thức bước vào Đợt 1 của chiến dịch cải tổ: "
        "Xây dựng nền tảng dữ liệu thật, chuẩn hóa mô hình nghiệp vụ và kết nối API xuyên suốt."
    )

    add_h2("2.1. Phân công công việc chi tiết trong Sprint 2 (21/09/2026 – 04/10/2026)")

    t_s2 = doc.add_table(rows=6, cols=3)
    t_s2.alignment = WD_TABLE_ALIGNMENT.CENTER
    t_s2.autofit = False
    t_s2.columns[0].width = Inches(1.3)
    t_s2.columns[1].width = Inches(2.6)
    t_s2.columns[2].width = Inches(2.58)

    headers = ["Thành viên", "Nội dung kỹ thuật đảm nhiệm", "Tiêu chí hoàn thành (Definition of Done)"]
    for j, h in enumerate(headers):
        c = t_s2.cell(0, j)
        set_cell_padding(c, top=80, bottom=80, left=100, right=100)
        set_cell_background(c, "1E3A5F")
        p = c.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(h)
        r.font.name = "Times New Roman"
        r.font.size = Pt(10.5)
        r.bold = True
        r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    tasks = [
        (
            "Trần Hữu Quốc Hướng\n(Trưởng nhóm)",
            "• Chốt tài liệu đặc tả nghiệp vụ cho Project, Requirement, Version và chuỗi liên kết truy vết.\n"
            "• Thiết kế bộ UI Component và Shell điều hướng mới trên React: Sidebar cố định, Topbar chọn Project, theme sáng trung tính, typography 14-16px, bảng dữ liệu tối ưu thao tác.\n"
            "• Xây dựng màn hình Đăng nhập (Auth), Chọn Project và Quản lý Yêu cầu (FR/NFR/User Story) kết nối API thật.",
            "• Giao diện đăng nhập, đổi dự án và danh sách yêu cầu chạy bằng API thật, không còn dùng dữ liệu mock cục bộ.\n"
            "• Refresh trình duyệt hoặc tải lại trang vẫn giữ đúng dữ liệu từ server.\n"
            "• Thiết kế đầy đủ các trạng thái loading skeleton, empty state, error/retry."
        ),
        (
            "Nguyễn Lê Đức Huy\n(Đồng phát triển)",
            "• Tái cấu trúc schema.prisma: Chuẩn hóa quan hệ nhiều-nhiều Requirement–TestCase theo cặp ID (bỏ defectId); lưu phiên bản bất biến (snapshots) và baseline đã duyệt; liên kết Defect trực tiếp với TestExecution.\n"
            "• Chạy Prisma migration tạo cơ sở dữ liệu PostgreSQL phát triển mới.\n"
            "• Viết script prisma/seed.ts nạp dữ liệu case study E-Commerce thực tế (ít nhất 6 yêu cầu, 12 test case, 4 defect) và 2 project để kiểm thử phân quyền.",
            "• Database schema mới được áp dụng hoàn chỉnh, migration lịch sử được lưu vào Git.\n"
            "• Lệnh npx prisma db seed chạy an toàn, nạp đủ dữ liệu mẫu chuẩn nghiệp vụ.\n"
            "• Không còn lỗi quan hệ dữ liệu hoặc trùng lặp bản ghi truy vết."
        ),
        (
            "Nguyễn Lê Đức Huy\n(Đồng phát triển)",
            "• Triển khai xác thực JWT và phân quyền Project Membership (RBAC: Project Manager, Developer, Tester) ở tầng Backend NestJS.\n"
            "• Xây dựng các Endpoint REST API (/api/v1) cho Projects/Members và Requirements/Versions có gắn Role Guards bảo vệ thực tế.\n"
            "• Thiết lập test harness cơ bản cho backend (Jest).",
            "• Endpoint API kiểm tra đúng quyền của user theo project đang thao tác; chặn truy cập chéo trái phép bằng ID.\n"
            "• DTO validation đầy đủ, tài liệu Swagger/OpenAPI được cập nhật làm hợp đồng giao tiếp FE/BE.\n"
            "• Viết ít nhất 2 bài unit test kiểm tra logic phân quyền."
        ),
        (
            "Cả hai thành viên\n(Phối hợp thực hiện)",
            "• Tích hợp Frontend → Backend → Database cho luồng quản lý yêu cầu.\n"
            "• Rà soát mã nguồn, kiểm tra tính tương thích giữa React Query/Fetch client và NestJS REST API.\n"
            "• Kiểm tra build production cho cả 2 phía FE và BE.",
            "• Cả 2 dự án frontend và backend đều chạy build thành công (npm run build không có lỗi).\n"
            "• Luồng tạo yêu cầu nháp, xem chi tiết và cập nhật yêu cầu hoạt động ổn định trên CSDL thật."
        ),
        (
            "Nghiệm thu chéo\n(Sprint 2 Review)",
            "• Quốc Hướng kiểm tra API backend và dữ liệu seed của Huy.\n"
            "• Đức Huy kiểm tra giao diện và luồng xử lý lỗi của Hướng.\n"
            "• Tổng hợp báo cáo tiến độ Sprint 2 gửi GVHD theo đúng hạn.",
            "• Biên bản nghiệm thu nội bộ đạt yêu cầu; chuẩn bị sẵn sàng bước vào Sprint 3 (Luồng nghiệp vụ lõi)."
        )
    ]

    for idx, (assignee, content, dod) in enumerate(tasks, start=1):
        row = t_s2.rows[idx]
        for col_idx, text in enumerate([assignee, content, dod]):
            c = row.cells[col_idx]
            set_cell_padding(c, top=60, bottom=60, left=80, right=80)
            if idx % 2 == 1:
                set_cell_background(c, "F8FAFC")
            p = c.paragraphs[0]
            p.paragraph_format.line_spacing = 1.15
            p.paragraph_format.space_after = Pt(2)
            r = p.add_run(text)
            r.font.name = "Times New Roman"
            r.font.size = Pt(10)
            if col_idx == 0:
                r.bold = True
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            else:
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT

    set_table_borders(t_s2, color="CBD5E1", sz="4")

    # Space
    doc.add_paragraph().paragraph_format.space_after = Pt(4)

    add_h2("2.2. Lộ trình tổng thể các đợt phát triển tiếp theo (Bám sát Đề cương Đồ án 1)")
    add_p("Nhóm phân bổ 5 đợt triển khai kỹ thuật nhằm hoàn thành toàn bộ khối lượng công việc trước thời hạn chính thức:")

    t_roadmap = doc.add_table(rows=6, cols=3)
    t_roadmap.alignment = WD_TABLE_ALIGNMENT.CENTER
    t_roadmap.autofit = False
    t_roadmap.columns[0].width = Inches(1.3)
    t_roadmap.columns[1].width = Inches(2.7)
    t_roadmap.columns[2].width = Inches(2.48)

    r_headers = ["Đợt & Thời gian", "Trọng tâm kỹ thuật", "Mục tiêu nghiệm thu"]
    for j, h in enumerate(r_headers):
        c = t_roadmap.cell(0, j)
        set_cell_padding(c, top=70, bottom=70, left=90, right=90)
        set_cell_background(c, "1E3A5F")
        p = c.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(h)
        r.font.name = "Times New Roman"
        r.font.size = Pt(10.5)
        r.bold = True
        r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    roadmap_data = [
        (
            "Đợt 1 (Sprint 2)\n21/09 – 04/10",
            "Nền tảng & Dữ liệu thật: Schema mới, Prisma migration, seed data E-commerce, xác thực JWT, RBAC Guards; UI Shell mới, Đăng nhập, Chọn Project và Quản lý Yêu cầu.",
            "Đăng nhập tài khoản thật, tạo/xem yêu cầu qua API; refresh giữ nguyên dữ liệu; cả FE/BE build thành công."
        ),
        (
            "Đợt 2 (Sprint 3)\n05/10 – 18/10",
            "Luồng nghiệp vụ lõi: UI Version/diff/approval, review link, ma trận truy vết; backend baseline, suspect engine, Test Case, Test Execution, ghi Defect từ test và thủ công, luồng resolve/retest.",
            "Demo hoàn chỉnh luồng nghiệp vụ bắt buộc bằng 3 tài khoản (PM, Dev, Tester) trên dữ liệu thật."
        ),
        (
            "Đợt 3 (Sprint 4)\n19/10 – 01/11",
            "Hoàn thiện phạm vi và UI: Quản lý Test Plan, lịch sử thực thi, API lọc/phân trang nâng cao, chuẩn hóa giao diện và trải nghiệm bảng dữ liệu trên toàn bộ ứng dụng.",
            "Tất cả các module có CRUD thật; loại bỏ hoàn toàn dữ liệu mock khỏi ứng dụng."
        ),
        (
            "Đợt 4 (Sprint 5)\n02/11 – 15/11",
            "Số liệu & Bàn giao: Dashboard chỉ số chất lượng thực tế, thông báo nội bộ, xuất báo cáo CSV/PDF; triển khai demo online (Vercel/Render/Supabase) và Docker local.",
            "Đầy đủ phạm vi đề cương; số liệu dashboard khớp CSDL; chạy được demo cả online và offline."
        ),
        (
            "Đợt 5 (Sprint 6)\n16/11 – 24/11",
            "Dự phòng & Hoàn tất tài liệu: Nghiệm thu chéo, đo độ bao phủ kiểm thử (mục tiêu ≥ 70%), hoàn thiện bộ sưu tập Prompt Engineering và hoàn chỉnh báo cáo cuối kỳ.",
            "Hệ thống ổn định trước 21/11; hoàn thành toàn bộ sản phẩm và hồ sơ nghiệm thu trước 24/11."
        )
    ]

    for idx, (period, focus, goal) in enumerate(roadmap_data, start=1):
        row = t_roadmap.rows[idx]
        for col_idx, text in enumerate([period, focus, goal]):
            c = row.cells[col_idx]
            set_cell_padding(c, top=50, bottom=50, left=70, right=70)
            if idx % 2 == 1:
                set_cell_background(c, "F8FAFC")
            p = c.paragraphs[0]
            p.paragraph_format.line_spacing = 1.15
            p.paragraph_format.space_after = Pt(2)
            r = p.add_run(text)
            r.font.name = "Times New Roman"
            r.font.size = Pt(10)
            if col_idx == 0:
                r.bold = True
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            else:
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT

    set_table_borders(t_roadmap, color="CBD5E1", sz="4")

    # Space
    doc.add_paragraph().paragraph_format.space_after = Pt(4)

    add_h2("2.3. Các quy tắc nghiệp vụ cốt lõi đã chốt để triển khai luồng lõi")
    add_bullet(
        " Mỗi yêu cầu lưu bản đang soạn (draft) và baseline đã duyệt gần nhất (bằng các snapshot bất biến). "
        "Bản đang soạn không làm mất hiệu lực của baseline hiện hành. Test Case chỉ bị đánh dấu cần rà soát (suspect link) "
        "khi một baseline mới được PM phê duyệt chính thức.",
        bold_prefix="Phiên bản yêu cầu và Baseline:"
    )
    add_bullet(
        " Việc xác nhận rà soát liên kết không tự động sinh kết quả PASS cho ca kiểm thử; "
        "ngược lại, một lượt chạy PASS cũng không tự động xóa cảnh báo nghi vấn nếu nội dung test chưa được xác nhận rà soát.",
        bold_prefix="Nguyên tắc độc lập Rà soát – Chạy test:"
    )
    add_bullet(
        " Một ca kiểm thử có thể kiểm tra nhiều yêu cầu. Khi yêu cầu A nâng baseline, liên kết với A bị đánh dấu nghi vấn, "
        "nhưng liên kết với yêu cầu B vẫn hợp lệ. Tester xác nhận rà soát cho yêu cầu A tuyệt đối không được xóa cảnh báo nghi vấn của yêu cầu B.",
        bold_prefix="Độ độc lập của liên kết nhiều-nhiều:"
    )
    add_bullet(
        " Developer chỉ được phép cập nhật tiến độ xử lý và chuyển lỗi sang RESOLVED. "
        "Tester bắt buộc phải thực hiện lượt chạy kiểm thử lại (retest tạo TestExecution mới độc lập) để xác nhận đóng (CLOSED) "
        "hoặc mở lại (REOPENED) lỗi. Developer không có quyền tự ý đóng lỗi.",
        bold_prefix="Vòng đời lỗi và phân quyền nghiêm ngặt:"
    )

    # ---------------------------------------------------------------------------
    # MỤC 3: KHÓ KHĂN, VƯỚNG MẮC VÀ ĐỀ XUẤT VỚI GVHD
    # ---------------------------------------------------------------------------
    add_h1("3. KHÓ KHĂN, VƯỚNG MẮC VÀ ĐỀ XUẤT VỚI GIẢNG VIÊN HƯỚNG DẪN")

    add_h2("3.1. Các vấn đề kỹ thuật nhóm đã chủ động giải quyết")
    add_bullet(
        " Khi PM duyệt baseline yêu cầu trong khi thành viên khác đang chỉnh sửa nháp hoặc rà soát liên kết, "
        "nguy cơ xảy ra xung đột dữ liệu (concurrency conflict). "
        "Giải pháp của nhóm: Sử dụng cơ chế Interactive Transaction của Prisma và kiểm tra trường revision (optimistic locking). "
        "Khi phát hiện dữ liệu đã bị thay đổi bởi phiên làm việc khác, hệ thống sẽ từ chối thao tác và trả thông báo yêu cầu tải lại dữ liệu mới nhất.",
        bold_prefix="Về kiểm soát xung đột dữ liệu:"
    )
    add_bullet(
        " Trong thiết kế CSDL, nhóm gặp bài toán lưu trữ phiên bản yêu cầu mà một lượt chạy kiểm thử (TestExecution) đã thực hiện xác minh. "
        "Giải pháp của nhóm: Thiết lập bảng liên kết execution_versions lưu tập các snapshot phiên bản yêu cầu tại thời điểm thực thi. "
        "Điều này đảm bảo khi yêu cầu nâng baseline mới, các kết quả PASS cũ vẫn được lưu giữ trung thực trong lịch sử nhưng hệ thống xác định "
        "là 'Chưa xác minh baseline hiện hành'.",
        bold_prefix="Về tính toàn vẹn của lịch sử kiểm thử:"
    )

    add_h2("3.2. Đề xuất xin ý kiến định hướng từ Thầy Võ Tuấn Kiệt")
    add_p(
        "Nhóm kính mong Thầy xem xét và cho ý kiến định hướng về 2 vấn đề chuyên môn quan trọng sau:"
    )
    add_bullet(
        " Nhóm đã chuẩn hóa mô hình dữ liệu bằng cách tách riêng bảng liên kết Requirement–TestCase (chỉ lưu quan hệ kiểm chứng coverage và suspect flag) "
        "và liên kết Defect phát sinh từ TestExecution thất bại (kèm hỗ trợ Defect thủ công có liên kết phiên bản yêu cầu). "
        "Nhóm xin ý kiến Thầy xem hướng phân rã này đã hoàn toàn chuẩn hóa theo chuẩn công nghiệp hay cần bổ sung thêm ràng buộc nghiệp vụ nào khác?",
        bold_prefix="1. Về thiết kế mô hình CSDL Traceability:"
    )
    add_bullet(
        " Thay vì đưa vào các công thức trừu tượng của ISO/IEC 25010 (như độ tin cậy phần mềm, khả năng bảo trì) vốn đòi hỏi công cụ đo lường mã nguồn phức tạp, "
        "nhóm đề xuất tập trung vào bộ chỉ số SQA thực chiến bám sát dữ liệu thực thi: Tỷ lệ bao phủ theo baseline, Tỷ lệ ca kiểm thử vượt qua hiện hành (Pass Rate), "
        "Mật độ lỗi trên yêu cầu (Defect Density), Thời gian trung bình khắc phục lỗi (MTTR) và Tỷ lệ yêu cầu chưa có test (Orphan Rate). "
        "Nhóm kính xin Thầy xác nhận hướng tiếp cận số liệu này để nhóm tập trung xây dựng trang Dashboard chính xác và thuyết phục nhất.",
        bold_prefix="2. Về bộ chỉ số đo lường chất lượng:"
    )

    # ---------------------------------------------------------------------------
    # Sign-off Block
    # ---------------------------------------------------------------------------
    p_sp3 = doc.add_paragraph()
    p_sp3.paragraph_format.space_before = Pt(14)
    p_sp3.paragraph_format.space_after = Pt(2)

    t_sign = doc.add_table(rows=1, cols=2)
    t_sign.alignment = WD_TABLE_ALIGNMENT.CENTER
    t_sign.autofit = False
    t_sign.columns[0].width = Inches(3.2)
    t_sign.columns[1].width = Inches(3.28)

    c_s_left = t_sign.cell(0, 0)
    p_sl = c_s_left.paragraphs[0]
    p_sl.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p_sl.add_run("XÁC NHẬN CỦA GVHD\n")
    r.font.name = "Times New Roman"
    r.font.size = Pt(11)
    r.bold = True
    r = p_sl.add_run("(Ký và ghi rõ họ tên)\n\n\n\n\n")
    r.font.name = "Times New Roman"
    r.font.size = Pt(10)
    r.italic = True
    r = p_sl.add_run("ThS. Võ Tuấn Kiệt")
    r.font.name = "Times New Roman"
    r.font.size = Pt(11)
    r.bold = True

    c_s_right = t_sign.cell(0, 1)
    p_sr = c_s_right.paragraphs[0]
    p_sr.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p_sr.add_run("TP. Hồ Chí Minh, ngày 20 tháng 09 năm 2026\n")
    r.font.name = "Times New Roman"
    r.font.size = Pt(10.5)
    r.italic = True
    r = p_sr.add_run("ĐẠI DIỆN NHÓM THỰC HIỆN (NHÓM 05)\n")
    r.font.name = "Times New Roman"
    r.font.size = Pt(11)
    r.bold = True
    r = p_sr.add_run("Trưởng nhóm\n\n\n\n")
    r.font.name = "Times New Roman"
    r.font.size = Pt(10)
    r.italic = True
    r = p_sr.add_run("Trần Hữu Quốc Hướng")
    r.font.name = "Times New Roman"
    r.font.size = Pt(11)
    r.bold = True

    # Remove borders from sign-off table
    tblPr = t_sign._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="none"/><w:bottom w:val="none"/><w:left w:val="none"/>'
        f'<w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/>'
        f'</w:tblBorders>'
    )
    tblPr.append(borders)

    output_path = os.path.join("reports", "Nhom05_20260920.docx")
    doc.save(output_path)
    print(f"Báo cáo DOCX đã được tạo thành công tại: {output_path}")

if __name__ == "__main__":
    create_report()
