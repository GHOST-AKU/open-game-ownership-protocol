from pathlib import Path
import re

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor


PROJECT_ROOT = Path(__file__).resolve().parent.parent
DOCX_PATH = PROJECT_ROOT / "whitepaper" / "open-game-ownership-protocol-whitepaper.docx"
SOURCE_PATH = DOCX_PATH.with_suffix(".md")
version_match = re.search(r'^short-version:\s*"([^"]+)"\s*$', SOURCE_PATH.read_text(encoding="utf-8"), re.MULTILINE)
if version_match is None:
    raise ValueError("Whitepaper source must declare short-version metadata")
SHORT_VERSION = version_match.group(1)
INK = RGBColor(0x17, 0x21, 0x26)
TEAL = RGBColor(0x08, 0x7F, 0x8C)
MUTED = RGBColor(0x62, 0x70, 0x78)


def set_east_asia_font(style, name: str) -> None:
    style.font.name = name
    style._element.rPr.rFonts.set(qn("w:eastAsia"), name)


def set_cell_shading(cell, fill: str) -> None:
    properties = cell._tc.get_or_add_tcPr()
    shading = properties.find(qn("w:shd"))
    if shading is None:
        shading = OxmlElement("w:shd")
        properties.append(shading)
    shading.set(qn("w:fill"), fill)


def add_page_number(paragraph) -> None:
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = paragraph.add_run()
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instruction = OxmlElement("w:instrText")
    instruction.set(qn("xml:space"), "preserve")
    instruction.text = " PAGE "
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run._r.extend([begin, instruction, end])
    run.font.name = "Arial"
    run.font.size = Pt(9)
    run.font.color.rgb = MUTED


document = Document(DOCX_PATH)
document.core_properties.title = "Open Game Ownership Protocol"
document.core_properties.subject = "OGOP by OGO：面向买断制电子游戏的可携带数字使用权协议"
document.core_properties.author = "Open Gaming Oasis (OGO)"
document.core_properties.keywords = "数字使用权, 游戏许可证, License NFT, 买断制游戏, 开放协议"

for section in document.sections:
    section.page_width = Cm(21)
    section.page_height = Cm(29.7)
    section.top_margin = Cm(2.25)
    section.bottom_margin = Cm(2.1)
    section.left_margin = Cm(2.45)
    section.right_margin = Cm(2.45)
    section.header_distance = Cm(1.0)
    section.footer_distance = Cm(1.0)
    section.header.is_linked_to_previous = False
    header = section.header.paragraphs[0]
    header.text = f"OGOP BY OGO  ·  WHITEPAPER {SHORT_VERSION}"
    header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    for run in header.runs:
        run.font.name = "Arial"
        run.font.size = Pt(8)
        run.font.color.rgb = MUTED
    section.footer.is_linked_to_previous = False
    footer = section.footer.paragraphs[0]
    footer.clear()
    add_page_number(footer)

normal = document.styles["Normal"]
set_east_asia_font(normal, "SimSun")
normal.font.size = Pt(10.5)
normal.font.color.rgb = INK
normal.paragraph_format.line_spacing = 1.35
normal.paragraph_format.space_after = Pt(5)
normal.paragraph_format.first_line_indent = Cm(0.74)

for name, size, color in [
    ("Title", 30, INK),
    ("Subtitle", 16, TEAL),
    ("Heading 1", 18, INK),
    ("Heading 2", 13, TEAL),
    ("Heading 3", 11, TEAL),
]:
    if name not in document.styles:
        continue
    style = document.styles[name]
    set_east_asia_font(style, "Microsoft YaHei")
    style.font.size = Pt(size)
    style.font.bold = name != "Subtitle"
    style.font.color.rgb = color
    style.paragraph_format.keep_with_next = True
    style.paragraph_format.space_before = Pt(14 if name.startswith("Heading") else 0)
    style.paragraph_format.space_after = Pt(7)

if "Date" in document.styles:
    date_style = document.styles["Date"]
    set_east_asia_font(date_style, "Arial")
    date_style.font.size = Pt(10)
    date_style.font.color.rgb = MUTED

for paragraph in document.paragraphs:
    style_name = paragraph.style.name if paragraph.style else ""
    if style_name.startswith("Heading"):
        paragraph.paragraph_format.page_break_before = style_name == "Heading 1"
    if style_name in {"Source Code", "Verbatim Char"}:
        paragraph.paragraph_format.first_line_indent = Cm(0)
        paragraph.paragraph_format.left_indent = Cm(0.55)
        paragraph.paragraph_format.right_indent = Cm(0.35)
        paragraph.paragraph_format.space_before = Pt(4)
        paragraph.paragraph_format.space_after = Pt(7)
        for run in paragraph.runs:
            run.font.name = "Consolas"
            run._element.rPr.rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")
            run.font.size = Pt(8.5)
    if paragraph._p.xpath(".//w:drawing"):
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
        paragraph.paragraph_format.first_line_indent = Cm(0)

for table in document.tables:
    table.autofit = True
    if table.rows:
        header_row = table.rows[0]
        table_properties = table._tbl.tblPr
        table_header = OxmlElement("w:tblHeader")
        table_header.set(qn("w:val"), "true")
        header_row._tr.get_or_add_trPr().append(table_header)
        for cell in header_row.cells:
            set_cell_shading(cell, "087F8C")
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            for paragraph in cell.paragraphs:
                paragraph.paragraph_format.first_line_indent = Cm(0)
                for run in paragraph.runs:
                    run.font.bold = True
                    run.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
    for row in table.rows[1:]:
        for cell in row.cells:
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            for paragraph in cell.paragraphs:
                paragraph.paragraph_format.first_line_indent = Cm(0)
                paragraph.paragraph_format.space_after = Pt(2)

for section in document.sections:
    if section.start_type == WD_SECTION.NEW_PAGE:
        continue

document.save(DOCX_PATH)
print(DOCX_PATH)
