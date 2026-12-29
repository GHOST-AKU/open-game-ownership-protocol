from pathlib import Path
import json
import re

from docx import Document
from uuid import uuid5, NAMESPACE_URL
from docx.opc.part import Part
from docx.opc.packuri import PackURI
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from lxml import etree
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT, WD_TAB_LEADER
from docx.oxml import OxmlElement, parse_xml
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
FONT = "Source Han Sans CN VF"
INK = RGBColor(0x00, 0x00, 0x00)
MUTED = RGBColor(0x4B, 0x4B, 0x4B)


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
    run.font.name = FONT
    run.font.size = Pt(9)
    run.font.color.rgb = MUTED


document = Document(DOCX_PATH)
document.core_properties.title = source_metadata("title")
document.core_properties.language = "zh-CN"
document.core_properties.version = source_metadata("version")
document.core_properties.subject = source_metadata("subtitle")
document.core_properties.author = AUTHOR
document.core_properties.keywords = "数字使用权, 游戏许可证, License NFT, 买断制游戏, 开放协议"

for section in document.sections:
    section.page_width = Cm(21)
    section.page_height = Cm(29.7)
    section.top_margin = Cm(2.4)
    section.bottom_margin = Cm(2.4)
    section.left_margin = Cm(2.5)
    section.right_margin = Cm(2.5)
    section.header_distance = Cm(1.0)
    section.footer_distance = Cm(1.0)
    section.header.is_linked_to_previous = False
    header = section.header.paragraphs[0]
    header.text = f"OGOP  ·  WHITEPAPER {SHORT_VERSION}"
    header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    for run in header.runs:
        run.font.name = FONT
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
set_east_asia_font(normal, FONT)
normal.font.size = Pt(11)
normal.font.color.rgb = INK
normal.paragraph_format.line_spacing = Pt(17.5)
normal.paragraph_format.space_after = Pt(5)
normal.paragraph_format.first_line_indent = Cm(0)
normal.paragraph_format.widow_control = True
for name in ("Body Text", "First Paragraph", "Compact", "Bibliography", "Source Code"):
    style = document.styles[name]
    compact = name in ("Bibliography", "Source Code")
    style.font.size = Pt(9.5 if compact else 11)
    style.paragraph_format.line_spacing = Pt(15 if compact else 17.5)
    style.paragraph_format.space_before = Pt(0)
    style.paragraph_format.space_after = Pt(4 if name == "Compact" else 5)
document.styles["Verbatim Char"].font.size = Pt(9.5)

for name, size, color in [
    ("Title", 22, INK),
    ("Subtitle", 13, INK),
    ("Heading 1", 18, INK),
    ("Heading 2", 14, INK),
    ("Heading 3", 12, INK),
]:
    if name not in document.styles:
        continue
    style = document.styles[name]
    set_east_asia_font(style, FONT)
    style.font.size = Pt(size)
    style.font.bold = name != "Subtitle"
    style.font.color.rgb = color
    style.paragraph_format.keep_with_next = True
    style.paragraph_format.line_spacing = Pt(size + 6)
    style.paragraph_format.space_before = Pt({18: 18, 14: 14, 12: 11}.get(size, 0))
    style.paragraph_format.space_after = Pt(7)

if "Date" in document.styles:
    date_style = document.styles["Date"]
    set_east_asia_font(date_style, FONT)
    date_style.font.size = Pt(10)
    date_style.font.color.rgb = MUTED

# Word creates TOC entries when its field updates. Define both tab stops now:
# the first separates the section number from its title, the second aligns
# the page number. A single right-aligned stop misplaces the title and wraps
# the page number onto a second line.
for level in range(1, 4):
    toc_name = f"TOC {level}"
    toc_style = (document.styles[toc_name] if toc_name in document.styles
                 else document.styles.add_style(toc_name, WD_STYLE_TYPE.PARAGRAPH))
    toc_style.base_style = normal
    set_east_asia_font(toc_style, FONT)
    toc_style.font.size = Pt(10.5)
    toc_style.font.color.rgb = INK
    fmt = toc_style.paragraph_format
    fmt.first_line_indent = Cm(0)
    fmt.left_indent = Cm(0.5 * (level - 1))
    fmt.right_indent = Cm(0)
    fmt.space_before = Pt(0)
    fmt.space_after = Pt(3)
    fmt.line_spacing = Pt(17.5)
    fmt.keep_with_next = False
    fmt.tab_stops.clear_all()
    # Reserve enough room for Word's generated section number and indentation.
    fmt.tab_stops.add_tab_stop(Cm(1.7 + 0.6 * (level - 1)))
    fmt.tab_stops.add_tab_stop(Cm(16), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)

toc_heading = document.styles["TOC Heading"]
toc_heading.font.color.rgb = INK
toc_heading.paragraph_format.page_break_before = True
toc_heading.paragraph_format.first_line_indent = Cm(0)

# The empty TOC field paragraph otherwise inherits Normal's first-line indent.
# Word carries that direct formatting into generated entries on field update,
# overriding the TOC styles and skipping the short number-to-title tab stop.
for toc_block in document.element.xpath(".//w:sdt"):
    if not any(node.get(qn("w:val")) == "Table of Contents"
               for node in toc_block.iter(qn("w:docPartGallery"))):
        continue
    for toc_paragraph in toc_block.iter(qn("w:p")):
        properties = toc_paragraph.get_or_add_pPr()
        indent = properties.find(qn("w:ind"))
        if indent is None:
            indent = OxmlElement("w:ind")
            properties.append(indent)
        indent.set(qn("w:firstLine"), "0")

for paragraph in document.paragraphs:
    style_name = paragraph.style.name if paragraph.style else ""
    if style_name.startswith("Heading"):
        paragraph.paragraph_format.page_break_before = paragraph.text == "摘要"
    if paragraph.text.startswith("凭证截止时间 ="):
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
        paragraph.paragraph_format.keep_with_next = True
    if paragraph.text.startswith(("English abstract.", "The holder signs", "This path requires")):
        for run in paragraph.runs:
            lang = OxmlElement("w:lang")
            lang.set(qn("w:val"), "en-US")
            run._r.get_or_add_rPr().append(lang)
    if style_name in {"Source Code", "Verbatim Char"}:
        paragraph.paragraph_format.first_line_indent = Cm(0)
        paragraph.paragraph_format.left_indent = Cm(0.55)
        paragraph.paragraph_format.right_indent = Cm(0.35)
        paragraph.paragraph_format.space_before = Pt(4)
        paragraph.paragraph_format.space_after = Pt(7)
        for run in paragraph.runs:
            run.font.name = FONT
            run._element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
            run.font.size = Pt(8.5)
    if paragraph._p.xpath(".//w:drawing"):
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
        paragraph.paragraph_format.first_line_indent = Cm(0)

for table in document.tables:
    table.autofit = True
    if table.rows:
        header_row = table.rows[0]
        table_header = OxmlElement("w:tblHeader")
        table_header.set(qn("w:val"), "true")
        header_row._tr.get_or_add_trPr().append(table_header)
        for cell in header_row.cells:
            set_cell_shading(cell, "EAEAEA")
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            for paragraph in cell.paragraphs:
                paragraph.paragraph_format.first_line_indent = Cm(0)
                for run in paragraph.runs:
                    run.font.bold = True
                    run.font.color.rgb = INK
    for row in table.rows[1:]:
        for cell in row.cells:
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            for paragraph in cell.paragraphs:
                paragraph.paragraph_format.first_line_indent = Cm(0)
                paragraph.paragraph_format.space_after = Pt(2)

    for row in table.rows:
        row._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))
        for cell in row.cells:
            for paragraph in cell.paragraphs:
                paragraph.paragraph_format.line_spacing = Pt(15)
                for run in paragraph.runs:
                    run.font.size = Pt(9.5)

# Pandoc supplies the title, subtitle, author and date from the Markdown source.
# Keep the original logo bytes in the DOCX and place them on its white first page.
title = next(p for p in document.paragraphs if p.style.name == "Title")
logo = title.insert_paragraph_before()
logo.paragraph_format.space_before = Pt(17)
logo.paragraph_format.space_after = Pt(6)
logo.paragraph_format.keep_with_next = True
logo.paragraph_format.first_line_indent = Cm(0)
logo.alignment = WD_ALIGN_PARAGRAPH.CENTER
logo.paragraph_format.line_spacing = 1.0
shape = logo.add_run().add_picture(str(COVER_IMAGE), width=Cm(9.9))
shape._inline.docPr.set("descr", "OGOP — Open Game Ownership Protocol")

cover_styles = {"Title", "Subtitle", "Author", "Date"}
for paragraph in document.paragraphs:
    if paragraph.style.name in cover_styles:
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
        paragraph.paragraph_format.first_line_indent = Cm(0)
        paragraph.paragraph_format.keep_with_next = True
        paragraph.paragraph_format.line_spacing = 1.15
        for run in paragraph.runs:
            run.font.name = FONT
            fonts = run._element.get_or_add_rPr().rFonts
            for theme in ["asciiTheme", "hAnsiTheme", "eastAsiaTheme", "cstheme", "csTheme"]:
                fonts.attrib.pop(qn(f"w:{theme}"), None)
            fonts.set(qn("w:eastAsia"), FONT)
            fonts.set(qn("w:cs"), FONT)
            run.font.bold = paragraph.style.name == "Title"
            run.font.color.rgb = INK

author_paragraph = next(p for p in document.paragraphs if p.style.name == "Author")
author_paragraph.paragraph_format.space_before = Pt(58)
author_paragraph.paragraph_format.space_after = Pt(6)
for run in author_paragraph.runs:
    run.font.name = FONT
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
        run.font.name = FONT
        run._element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), FONT)
        run.font.size = Pt(11)
        run.font.color.rgb = INK
version_paragraph.paragraph_format.space_before = Pt(25)
date_paragraph.paragraph_format.keep_with_next = False

abstract = next(p for p in document.paragraphs if p.style.name == "Abstract")
abstract.paragraph_format.page_break_before = False
abstract.paragraph_format.keep_with_next = False
abstract.paragraph_format.space_before = Pt(38)
abstract.paragraph_format.line_spacing = Pt(17.5)
abstract.runs[0].text = "导读　" + abstract.runs[0].text

# Cache chapter links for readers that do not recalculate Word fields.
# Word computes page numbers for its own pagination when updating the TOC.
toc = document.element.xpath("//w:sdtContent")[0]
field = toc[-1]
end = field.xpath(".//w:fldChar[@w:fldCharType='end']")[0]
end.getparent().remove(end)
chapters = [p for p in document.paragraphs if p.style.name == "Heading 1"]
for i, chapter in enumerate(chapters):
    anchor = chapter._p.getprevious().get(qn("w:name"))
    if not anchor:
        raise ValueError("Missing chapter bookmark: " + chapter.text)
    entry = field if i == 0 else OxmlElement("w:p")
    entry.get_or_add_pPr().get_or_add_pStyle().val = document.styles["TOC 1"].style_id
    link = OxmlElement("w:hyperlink")
    link.set(qn("w:anchor"), anchor)
    label = OxmlElement("w:t")
    label.text = chapter.text.replace("\t", "  ")
    link.append(OxmlElement("w:r"))
    link[0].append(label)
    entry.append(link)
    if i:
        toc.append(entry)
last_run = OxmlElement("w:r")
last_run.append(end)
toc[-1].append(last_run)

# Word themeColor overrides an explicit RGB value. Normalize the actual OOXML
# styles and runs, including hyperlinks and the generated table of contents.
# Embedded brand images retain their original pixels.
text_roots = [document.styles.element, document.element,
              document.part.numbering_part.element]
for section in document.sections:
    text_roots.extend([section.header._element, section.footer._element,
                       section.first_page_header._element,
                       section.first_page_footer._element])
for root in text_roots:
    for color in root.iter(qn("w:color")):
        color.attrib.clear()
        color.set(qn("w:val"), "000000")

    for fonts in root.iter(qn("w:rFonts")):
        fonts.attrib.clear()
        for attr in ("ascii", "hAnsi", "eastAsia", "cs"):
            fonts.set(qn("w:" + attr), FONT)

for lang in document.styles.element.iter(qn("w:lang")):
    lang.set(qn("w:val"), "zh-CN")
    lang.set(qn("w:eastAsia"), "zh-CN")


def embed_fonts():
    table_part = document.part.part_related_by(RT.FONT_TABLE)
    table = parse_xml(table_part.blob)
    face = OxmlElement("w:font")
    face.set(qn("w:name"), FONT)
    for weight in ("Regular", "Bold"):
        path = PROJECT_ROOT / "tmp/publication/fonts" / f"SourceHanSansCN-{weight}.ttf"
        data = bytearray(path.read_bytes())
        # ECMA-376 embedded-font obfuscation covers the first 32 bytes.
        key = uuid5(NAMESPACE_URL, path.name)
        for i in range(32):
            data[i] ^= key.bytes[15 - i % 16]
        part = Part(PackURI(f"/word/fonts/{weight}.odttf"),
                    "application/vnd.openxmlformats-officedocument.obfuscatedFont",
                    bytes(data), document.part.package)
        embedded = OxmlElement("w:embed" + weight)
        embedded.set(qn("r:id"), table_part.relate_to(part, RT.FONT))
        embedded.set(qn("w:fontKey"), "{" + str(key).upper() + "}")
        embedded.set(qn("w:subsetted"), "true")
        face.append(embedded)
    table.append(face)
    table_part._blob = etree.tostring(table, encoding="UTF-8", xml_declaration=True)


embed_fonts()
document.save(DOCX_PATH)
print(DOCX_PATH)
