import docx
import shutil
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
SRC_DOCX = BASE_DIR / "Nhom05_20261011.docx"
DST_DOCX = BASE_DIR / "Nhom05_20261025.docx"

# Copy exactly to preserve all package parts, document settings, styles, fonts, and sections
shutil.copyfile(SRC_DOCX, DST_DOCX)

doc = docx.Document(DST_DOCX)

# Update runs while maintaining exact formatting and XML nodes
# P0: Title
doc.paragraphs[0].runs[0].text = "BÁO CÁO TIẾN ĐỘ ĐỒ ÁN 1 (25/10/2026)"

# P1: Nhóm
doc.paragraphs[1].runs[0].text = "Nhóm: 05"

# P2: GVHD
doc.paragraphs[2].runs[0].text = "GVHD: ThS. Võ Tuấn Kiệt"

# P3: Thành viên
doc.paragraphs[3].runs[0].text = "Thành viên: "
doc.paragraphs[3].runs[1].text = "Trần Hữu Quốc Hướng (24520644), Nguyễn Lê Đức Huy (24520680)"

# P4: Ngày báo cáo
doc.paragraphs[4].runs[0].text = "Ngày báo cáo: 25/10/2026"

# P5: Section 1 Header
doc.paragraphs[5].runs[0].text = "1. Kết quả thực hiện sau 2 tuần vừa qua:"

# P6: QH Result
doc.paragraphs[6].runs[0].text = "Quốc Hướng: "
doc.paragraphs[6].runs[1].text = "Hoàn thành thiết kế frontend cho quản lý dự án, thành viên và backlog; cải tổ toàn diện UI/UX theo tiêu chuẩn chất lượng cao. Tích hợp giao diện với API xác thực và quản trị."

# P7: DH Result
doc.paragraphs[7].runs[0].text = "Đức Huy: "
doc.paragraphs[7].runs[1].text = "Hoàn thiện backend NestJS, CSDL PostgreSQL/Prisma; triển khai cơ chế xác thực JWT, phân quyền RBAC (PM, Dev, Tester), bộ API nền tảng và kiểm thử tự động."
for r in doc.paragraphs[7].runs[2:]:
    r.text = ""

# P8: Both Result
doc.paragraphs[8].runs[0].text = "Cả "
doc.paragraphs[8].runs[1].text = "hai"
doc.paragraphs[8].runs[2].text = ": "
doc.paragraphs[8].runs[3].text = "Tích hợp thành công frontend và backend cho luồng xác thực và quản lý dự án; đối chiếu hợp đồng API và rà soát nghiệp vụ chuẩn bị cho phân hệ yêu cầu và kiểm thử."
for r in doc.paragraphs[8].runs[4:]:
    r.text = ""

# P9: Section 2 Header
doc.paragraphs[9].runs[0].text = "2."
doc.paragraphs[9].runs[1].text = " "
doc.paragraphs[9].runs[2].text = "Nội dung làm trong 2 tuần tới:"

# P10: QH Plan
doc.paragraphs[10].runs[0].text = "Quốc Hướng: "
doc.paragraphs[10].runs[1].text = "Trong Sprint 4 (26/10 - 08/11), phát triển giao diện quản lý FR/NFR, User Story, cơ chế Requirements Versioning và liên kết Requirement - Test Case."

# P11: DH Plan
doc.paragraphs[11].runs[0].text = "Đức Huy: "
doc.paragraphs[11].runs[1].text = "Xây dựng backend cho Test Plan, Test Case; hiện thực hóa quy tắc nghiệp vụ Suspect Link khi phiên bản yêu cầu thay đổi."

# P12: Both Plan
doc.paragraphs[12].runs[0].text = "Cả "
doc.paragraphs[12].runs[1].text = "hai"
doc.paragraphs[12].runs[2].text = ": "
doc.paragraphs[12].runs[3].text = "Rà soát ma trận truy vết hai chiều và tiến hành kiểm thử tích hợp liên kết giữa yêu cầu và ca kiểm thử."

# P13: Section 3 Header
doc.paragraphs[13].runs[0].text = "3. Khó khăn và vướng mắc"

# P14: Difficulties
doc.paragraphs[14].runs[0].text = "Cần chốt quy tắc xử lý khi yêu cầu cập nhật phiên bản mới để tự động cảnh báo Test Case liên kết mà vẫn bảo toàn bằng chứng kiểm thử của phiên bản cũ."
for r in doc.paragraphs[14].runs[1:]:
    r.text = ""

doc.save(DST_DOCX)
print("Saved:", DST_DOCX)
