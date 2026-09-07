from pathlib import Path
import json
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
source_text = SOURCE_PATH.read_text(encoding="utf-8")


def source_metadata(key: str) -> str:
    match = re.search(rf'^{re.escape(key)}:\s*("[^\n]+")\s*$', source_text, re.MULTILINE)
    if match is None:
        raise ValueError(f"Whitepaper source must declare quoted {key} metadata")
    return json.loads(match.group(1))


SHORT_VERSION = source_metadata("short-version")
AUTHOR = source_metadata("author")
EMAIL = source_metadata("email")
COVER_IMAGE = (SOURCE_PATH.parent / source_metadata("cover-image")).resolve()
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
document.core_properties.subject = source_metadata("subtitle")
document.core_properties.author = AUTHOR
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
    header.text = f"OGOP  ·  WHITEPAPER {SHORT_VERSION}"
    header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    for run in header.runs:
        run.font.name = "Arial"
        run.font.size = Pt(8)
        run.font.color.rgb = MUTED
    section.footer.is_linked_to_previous = False
    footer = section.footer.paragraphs[0]
    footer.clear()
    add_page_number(footer)

document.sections[0].different_first_page_header_footer = True
document.sections[0].first_page_header.paragraphs[0].clear()
document.sections[0].first_page_footer.paragraphs[0].clear()

normal = document.styles["Normal"]
set_east_asia_font(normal, "SimSun")
normal.font.size = Pt(10.5)
normal.font.color.rgb = INK
normal.paragraph_format.line_spacing = 1.35
normal.paragraph_format.space_after = Pt(5)
normal.paragraph_format.first_line_indent = Cm(0.74)

for name, size, color in [
    ("Title", 23, INK),
    ("Subtitle", 13, INK),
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

# Pandoc supplies the title, subtitle, author and date from the Markdown source.
# Keep the original logo bytes in the DOCX and place them on its white first page.
title = next(p for p in document.paragraphs if p.style.name == "Title")
logo = title.insert_paragraph_before()
logo.paragraph_format.space_before = Pt(17)
logo.paragraph_format.space_after = Pt(6)
logo.paragraph_format.keep_with_next = True
logo.paragraph_format.first_line_indent = Cm(0)
logo.alignment = WD_ALIGN_PARAGRAPH.CENTER
logo.add_run().add_picture(str(COVER_IMAGE), width=Cm(16.1))

cover_styles = {"Title", "Subtitle", "Author", "Date"}
for paragraph in document.paragraphs:
    if paragraph.style.name in cover_styles:
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
        paragraph.paragraph_format.first_line_indent = Cm(0)
        paragraph.paragraph_format.keep_with_next = True
        paragraph.paragraph_format.line_spacing = 1.15
        for run in paragraph.runs:
            run.font.name = "Arial"
            fonts = run._element.get_or_add_rPr().rFonts
            for theme in ["asciiTheme", "hAnsiTheme", "eastAsiaTheme", "cstheme", "csTheme"]:
                fonts.attrib.pop(qn(f"w:{theme}"), None)
            fonts.set(qn("w:eastAsia"), "Microsoft YaHei")
            fonts.set(qn("w:cs"), "Arial")
            run.font.bold = paragraph.style.name == "Title"
            run.font.color.rgb = INK

author_paragraph = next(p for p in document.paragraphs if p.style.name == "Author")
author_paragraph.paragraph_format.space_before = Pt(58)
author_paragraph.paragraph_format.space_after = Pt(6)
for run in author_paragraph.runs:
    run.font.name = "Arial"
    run.font.size = Pt(12)

date_paragraph = next(p for p in document.paragraphs if p.style.name == "Date")
email_paragraph = date_paragraph.insert_paragraph_before(EMAIL)
version_paragraph = date_paragraph.insert_paragraph_before(source_metadata("version"))
for paragraph in [email_paragraph, version_paragraph]:
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    paragraph.paragraph_format.first_line_indent = Cm(0)
    paragraph.paragraph_format.keep_with_next = True
    paragraph.paragraph_format.space_after = Pt(6)
    for run in paragraph.runs:
        run.font.name = "Arial"
        run._element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")
        run.font.size = Pt(11)
        run.font.color.rgb = INK
version_paragraph.paragraph_format.space_before = Pt(25)
date_paragraph.paragraph_format.keep_with_next = False

abstract = next(p for p in document.paragraphs if p.style.name == "Abstract")
abstract.paragraph_format.page_break_before = True

document.save(DOCX_PATH)
print(DOCX_PATH)
