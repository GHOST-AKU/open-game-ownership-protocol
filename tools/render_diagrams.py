from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "whitepaper" / "assets"
OUT.mkdir(parents=True, exist_ok=True)

WIDTH = 2400
HEIGHT = 1500
BG = "#F7F8F6"
INK = "#172126"
MUTED = "#5B686E"
LINE = "#AAB5B8"
ACCENT = "#087E8B"
PALE = "#DDEFF0"
WHITE = "#FFFFFF"


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    candidates = [
        Path("C:/Windows/Fonts/msyhbd.ttc" if bold else "C:/Windows/Fonts/msyh.ttc"),
        Path("C:/Windows/Fonts/simhei.ttf" if bold else "C:/Windows/Fonts/simsun.ttc"),
        Path("C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf"),
    ]
    for candidate in candidates:
        if candidate.exists():
            return ImageFont.truetype(str(candidate), size=size)
    raise FileNotFoundError("No Chinese-capable font found")


F_TITLE = font(72, bold=True)
F_LAYER = font(48, bold=True)
F_BODY = font(34)
F_SMALL = font(28)


def canvas(title: str, subtitle: str):
    image = Image.new("RGB", (WIDTH, HEIGHT), BG)
    draw = ImageDraw.Draw(image)
    draw.text((140, 92), title, font=F_TITLE, fill=INK)
    draw.text((144, 190), subtitle, font=F_BODY, fill=MUTED)
    draw.line((140, 260, WIDTH - 140, 260), fill=ACCENT, width=6)
    return image, draw


def centered(draw, box, title, body, fill=WHITE, outline=LINE, title_fill=INK):
    x0, y0, x1, y1 = box
    draw.rounded_rectangle(box, radius=28, fill=fill, outline=outline, width=4)
    title_box = draw.textbbox((0, 0), title, font=F_LAYER)
    title_w = title_box[2] - title_box[0]
    draw.text(((x0 + x1 - title_w) / 2, y0 + 34), title, font=F_LAYER, fill=title_fill)
    body_lines = body.split("\n")
    y = y0 + 112
    for line in body_lines:
        bbox = draw.textbbox((0, 0), line, font=F_SMALL)
        w = bbox[2] - bbox[0]
        draw.text(((x0 + x1 - w) / 2, y), line, font=F_SMALL, fill=MUTED)
        y += 43


def arrow(draw, start, end, color=ACCENT, width=6):
    draw.line((*start, *end), fill=color, width=width)
    x, y = end
    if abs(end[1] - start[1]) >= abs(end[0] - start[0]):
        direction = 1 if end[1] > start[1] else -1
        draw.polygon([(x, y), (x - 16, y - 28 * direction), (x + 16, y - 28 * direction)], fill=color)
    else:
        direction = 1 if end[0] > start[0] else -1
        draw.polygon([(x, y), (x - 28 * direction, y - 16), (x - 28 * direction, y + 16)], fill=color)


def render_layers():
    image, draw = canvas("四层协议架构", "外层可以替换与竞争；数字使用权内核保持最小、稳定、可验证")
    boxes = [
        ((250, 330, 2150, 555), "第四层  开放生态", "公开规范 · SDK · 参考实现 · 兼容测试 · 第三方平台", WHITE, LINE),
        ((390, 600, 2010, 825), "第三层  商业与流转", "销售 · 支付 · 退款 · 税务 · 赠与 · 转售 · 继承", WHITE, LINE),
        ((530, 870, 1870, 1095), "第二层  玩家身份与权益", "身份 · 存档 · 成就 · DLC · 特殊内容 · 在线服务", WHITE, LINE),
        ((670, 1140, 1730, 1390), "第一层  数字使用权内核", "钱包 + License NFT\n激活 + 限时本地凭证", PALE, ACCENT),
    ]
    for box, title, body, fill, outline in boxes:
        centered(draw, box, title, body, fill=fill, outline=outline, title_fill=ACCENT if fill == PALE else INK)
    image.save(OUT / "four-layer-architecture.png", dpi=(300, 300))


def render_activation():
    image, draw = canvas("购买、激活与离线使用", "钱包只在取得与刷新设备授权时参与；日常启动使用本地设备密钥")
    steps = [
        ("1", "购买完成", "支付与合规层\n生成铸造授权"),
        ("2", "铸造 License", "NFT 进入用户钱包\n权利清单哈希固定"),
        ("3", "设备发起激活", "生成设备公钥\n创建一次性 nonce"),
        ("4", "钱包证明", "签署结构化请求\n验证链上当前持有人"),
        ("5", "本地能力", "签发限时凭证\n凭证期内离线运行"),
        ("6", "刷新或转移", "到期前重新验证\n转移后有界收敛"),
    ]
    y0 = 380
    box_w = 620
    box_h = 250
    positions = [(190, y0), (890, y0), (1590, y0), (1590, 980), (890, 980), (190, 980)]
    for (num, title, body), (x, y) in zip(steps, positions):
        draw.rounded_rectangle((x, y, x + box_w, y + box_h), radius=30, fill=WHITE, outline=LINE, width=4)
        draw.ellipse((x + 28, y + 28, x + 96, y + 96), fill=ACCENT)
        nb = draw.textbbox((0, 0), num, font=F_BODY)
        draw.text((x + 62 - (nb[2] - nb[0]) / 2, y + 39), num, font=F_BODY, fill=WHITE)
        draw.text((x + 125, y + 32), title, font=F_LAYER, fill=INK)
        for idx, line in enumerate(body.split("\n")):
            draw.text((x + 48, y + 135 + idx * 44), line, font=F_SMALL, fill=MUTED)
    arrow(draw, (810, 505), (875, 505))
    arrow(draw, (1510, 505), (1575, 505))
    arrow(draw, (1900, 650), (1900, 955))
    arrow(draw, (1590, 1105), (1525, 1105))
    arrow(draw, (890, 1105), (825, 1105))
    draw.rounded_rectangle((830, 735, 1570, 885), radius=24, fill=PALE, outline=ACCENT, width=4)
    note = "运行时：设备签名 + 本地凭证校验\n不发链上交易，不要求每次弹出钱包"
    for idx, line in enumerate(note.split("\n")):
        bbox = draw.textbbox((0, 0), line, font=F_BODY if idx == 0 else F_SMALL)
        w = bbox[2] - bbox[0]
        draw.text(((WIDTH - w) / 2, 762 + idx * 55), line, font=F_BODY if idx == 0 else F_SMALL, fill=ACCENT if idx == 0 else MUTED)
    image.save(OUT / "activation-flow.png", dpi=(300, 300))


def render_tradeoff():
    image, draw = canvas("离线转让的不可兼得条件", "普通个人计算机上，三个目标不能同时得到绝对保证")
    a = (WIDTH // 2, 370)
    b = (380, 1270)
    c = (2020, 1270)
    draw.polygon([a, b, c], outline=ACCENT, width=10)
    center = (WIDTH // 2, 940)
    draw.ellipse((center[0] - 210, center[1] - 110, center[0] + 210, center[1] + 110), fill=PALE, outline=ACCENT, width=5)
    for idx, line in enumerate(["OGOP 默认折中", "限时离线 + 有界收敛"]):
        use_font = F_LAYER if idx == 0 else F_SMALL
        bbox = draw.textbbox((0, 0), line, font=use_font)
        draw.text((center[0] - (bbox[2] - bbox[0]) / 2, center[1] - 70 + idx * 65), line, font=use_font, fill=ACCENT if idx == 0 else MUTED)

    labels = [
        (a, "无限期离线运行", "服务器和链暂时不可达时仍可使用", (WIDTH // 2, 305)),
        (b, "不控制用户设备", "不监视、不远程删除本地文件", (330, 1320)),
        (c, "转让后立即失效", "旧持有人不能继续使用", (1840, 1320)),
    ]
    for _, title, body, pos in labels:
        x, y = pos
        tb = draw.textbbox((0, 0), title, font=F_LAYER)
        draw.text((x - (tb[2] - tb[0]) / 2, y), title, font=F_LAYER, fill=INK)
        bb = draw.textbbox((0, 0), body, font=F_SMALL)
        draw.text((x - (bb[2] - bb[0]) / 2, y + 70), body, font=F_SMALL, fill=MUTED)

    draw.text((570, 720), "离线凭证越长", font=F_SMALL, fill=MUTED)
    draw.text((1560, 720), "撤销越及时", font=F_SMALL, fill=MUTED)
    draw.rounded_rectangle((1020, 1150, 1380, 1210), radius=16, fill=BG)
    draw.text((1090, 1155), "设备控制越强", font=F_SMALL, fill=MUTED)
    image.save(OUT / "offline-transfer-tradeoff.png", dpi=(300, 300))


def main():
    render_layers()
    render_activation()
    render_tradeoff()
    for path in sorted(OUT.glob("*.png")):
        with Image.open(path) as image:
            print(f"{path.name}: {image.width}x{image.height}, {path.stat().st_size} bytes")


if __name__ == "__main__":
    main()
