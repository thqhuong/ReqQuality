import sys
import os
import fitz
from markdown_it import MarkdownIt

def markdown_to_styled_html(md_content: str, title: str = "Báo Cáo Tiến Độ SE121") -> str:
    md = MarkdownIt()
    html_body = md.render(md_content)
    
    # Styled HTML with professional typography
    styled_html = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
    @page {{
        size: A4;
        margin: 20mm 20mm 20mm 20mm;
    }}
    body {{
        font-family: 'Segoe UI', 'Arial', sans-serif;
        font-size: 10.5pt;
        line-height: 1.5;
        color: #1e293b;
        margin: 0;
        padding: 0;
    }}
    h1 {{
        font-size: 18pt;
        color: #1e3a8a;
        text-align: center;
        margin-bottom: 8px;
        border-bottom: 2px solid #2563eb;
        padding-bottom: 6px;
    }}
    h2 {{
        font-size: 13pt;
        color: #1d4ed8;
        border-bottom: 1px solid #cbd5e1;
        padding-bottom: 4px;
        margin-top: 18px;
        margin-bottom: 8px;
    }}
    h3 {{
        font-size: 11pt;
        color: #0f172a;
        margin-top: 12px;
        margin-bottom: 6px;
    }}
    p {{
        margin: 5px 0;
    }}
    ul, ol {{
        margin: 5px 0 10px 20px;
        padding: 0;
    }}
    li {{
        margin-bottom: 4px;
    }}
    hr {{
        border: none;
        border-top: 1px solid #e2e8f0;
        margin: 14px 0;
    }}
    table {{
        width: 100%;
        border-collapse: collapse;
        margin: 12px 0;
        font-size: 9.5pt;
    }}
    th, td {{
        border: 1px solid #cbd5e1;
        padding: 6px 10px;
        text-align: left;
    }}
    th {{
        background-color: #f1f5f9;
        color: #0f172a;
        font-weight: bold;
    }}
    blockquote {{
        margin: 10px 0;
        padding: 8px 14px;
        background-color: #f8fafc;
        border-left: 4px solid #3b82f6;
        color: #334155;
        font-size: 9.5pt;
    }}
    code {{
        background-color: #f1f5f9;
        padding: 2px 5px;
        border-radius: 4px;
        font-family: 'Consolas', 'Courier New', monospace;
        font-size: 9pt;
        color: #0f172a;
    }}
    strong {{
        color: #0f172a;
    }}
</style>
</head>
<body>
{html_body}
</body>
</html>"""
    return styled_html

def convert_md_to_pdf(input_md_path: str, output_pdf_path: str):
    with open(input_md_path, "r", encoding="utf-8") as f:
        md_text = f.read()

    html_content = markdown_to_styled_html(md_text)
    
    # Generate PDF using PyMuPDF Story
    story = fitz.Story(html=html_content)
    writer = fitz.DocumentWriter(output_pdf_path)
    
    # A4 dimensions in points: 595.28 x 841.89
    rect = fitz.Rect(40, 40, 595.28 - 40, 841.89 - 40)
    
    more = True
    while more:
        device = writer.begin_page(fitz.paper_rect("a4"))
        more, _ = story.place(rect)
        story.draw(device)
        writer.end_page()
        
    writer.close()
    print(f"Successfully generated: {output_pdf_path}")

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python export_report_pdf.py <input.md> <output.pdf>")
        sys.exit(1)
    convert_md_to_pdf(sys.argv[1], sys.argv[2])
