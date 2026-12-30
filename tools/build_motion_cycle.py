"""Build the transparent README reel from the three approved motion SVGs."""

from pathlib import Path
import re
import xml.etree.ElementTree as ET

MOTION = Path(__file__).resolve().parents[1] / "brand" / "motion"
SOURCES = ("01-Key-Exchange", "02-Hard-Drop", "03-Particle-Orbit")
SVG = "{http://www.w3.org/2000/svg}"
XLINK = "http://www.w3.org/1999/xlink"
HREF = f"{{{XLINK}}}href"
ET.register_namespace("", SVG[1:-1])
ET.register_namespace("xlink", XLINK)

# Reel cuts at 60 fps: key[0:180], drop[240:360]+[0:180],
# orbit[240:360]+[0:180], key[240:360]. Only lengthen the holds and orbit.
HOLD = 1.4
TURN = 4.8
DROP = 3 + HOLD
ORBIT = DROP + 5 + HOLD
SPIN = ORBIT + 2
KEY_OUT = ORBIT + 5 + TURN + HOLD
DURATION = KEY_OUT + 2
# (start of source seconds 0..3, start of source seconds 4..6)
OFFSETS = ((0, KEY_OUT), (DROP + 2, DROP), (SPIN + TURN, ORBIT))
IDENTITY = "transform:translate(0px,0px) scale(1,1);opacity:1"


def percent(seconds):
    return f"{seconds * 100 / DURATION:.7f}".rstrip("0").rstrip(".") + "%"


def remap(css, scene):
    # Restore the author's 0.1 ms precision before moving the six-second tracks.
    keys = [(round(float(t) * .06, 4), value)
            for t, value in re.findall(r"([\d.]+)%\{([^}]+)\}", css)]
    assert keys[0][0] == 0 and keys[-1][0] == 6
    entry, exit_start = OFFSETS[scene]
    first = [(entry + t, value) for t, value in keys if t <= 3]
    last = [(exit_start + (t - 4), value) for t, value in keys if t >= 4]
    assert len(first) + len(last) == len(keys)
    # At the logo cut each layer is either fully registered or invisible.
    left, right = first[-1][1], last[0][1]
    shared = left == right == IDENTITY
    assert shared or (left.endswith("opacity:0") and right.endswith("opacity:0"))
    if scene == 1:
        # The last and first frames of Hard Drop coincide. Invisible effects
        # may reset their positions while hidden between the two segments.
        if last[-1][1] != first[0][1]:
            assert last[-1][1].endswith("opacity:0") and first[0][1].endswith("opacity:0")
            assert len(last) == 1 or last[-2][1] == last[-1][1]
        last.pop()
    return shared, first + last


def animation(name, frames):
    frames.sort()
    start, end = frames[0][1], frames[-1][1]
    if frames[0][0] > 0:
        assert start.endswith("opacity:0")
        frames.insert(0, (0, start))
    if frames[-1][0] < DURATION:
        assert end.endswith("opacity:0")
        frames.append((DURATION, end))
    assert start == end or (start.endswith("opacity:0") and end.endswith("opacity:0"))
    assert all(a[0] < b[0] for a, b in zip(frames, frames[1:]))
    body = "".join(percent(t) + "{" + value + "}" for t, value in frames)
    return "@keyframes " + name + "{" + body + "}"


def build():
    sources = [ET.parse(MOTION / "SVG" / (name + ".svg")).getroot() for name in SOURCES]
    base = sources[0]
    base.find(SVG + "title").text = "OGOP — Open Game Ownership Protocol"
    base.find(SVG + "desc").text = (
        f"Continuous {DURATION:g}-second reel. Key Exchange, Hard Drop and Particle Orbit."
    )
    defs = base.find(SVG + "defs")
    motion = base.find(f"{SVG}g[@class='motion']")
    # Eight common layers (four letters, four clipped wordmark sections).
    # Merge their keyframes in place so no scene switch or crossfade is needed.
    shared = []
    layers = [[] for _ in range(9)]
    tracks = []
    spin = ET.Element(SVG + "g", {"id": "orbit"})
    for scene, source in enumerate(sources):
        src_defs = source.find(SVG + "defs")
        if scene:
            assert all(ET.tostring(a) == ET.tostring(b) for a, b in zip(defs[:7], src_defs[:7]))
            # The last four clips are the same wordmark slices in all three sources.
            for clip, original in zip(src_defs[-4:], defs[7:11]):
                assert clip[0].attrib == original[0].attrib
            for clip in src_defs[7:-4]:
                clip.set("id", f"s{scene}-" + clip.get("id"))
                defs.append(clip)
        rules = dict(re.findall(r"@keyframes (f\d+)\{(.*)\}", source.find(SVG + "style").text))
        group = source.find(f"{SVG}g[@class='motion']")
        assert len(rules) == len(group)
        slot = 0
        for i, layer in enumerate(group):
            act = next(el for el in layer.iter() if el.get("class") == "act")
            original = act.get("style").split(":")[1]
            common, frames = remap(rules[original], scene)
            if common:
                ref = layer.find(".//" + SVG + "use").get(HREF)
                if scene:
                    assert shared[slot][0] == ref
                    shared[slot][1].extend(frames)
                else:
                    shared.append((ref, frames, layer))
                slot += 1
                if scene:
                    continue
            elif scene == 2 and i < 512:
                # One parent rotation keeps all pixels on the same clock and
                # preserves their size and spacing without 512 extra paths.
                assert frames[0][1] == frames[-1][1]
                if not len(spin):
                    layers[slot].append(spin)
                spin.append(layer)
            else:
                layers[slot].append(layer)
            if scene:
                for el in layer.iter():
                    if "clip-path" in el.attrib:
                        el.set("clip-path", el.get("clip-path").replace("#cut", f"#s{scene}-cut"))
            name = f"t{len(tracks)}"
            act.set("style", "animation-name:" + name)
            tracks.append((name, frames))
        assert slot == 8
    assert len(spin) == 512
    motion[:] = []
    for i, parts in enumerate(layers):
        motion.extend(parts)
        if i < len(shared):
            motion.append(shared[i][2])

    style = base.find(SVG + "style")
    style.text = """
.motion{display:none}
@media (prefers-reduced-motion:no-preference){
.still{display:none}
.motion{display:inline}
.act,#orbit{animation-duration:%gs;animation-timing-function:linear;animation-iteration-count:infinite;transform-origin:0 0;transform-box:view-box}
#orbit{animation-name:turn;transform-origin:724px 515px}
}
@keyframes turn{0%%,%s{transform:rotate(0deg)}%s,100%%{transform:rotate(360deg)}}
""" % (DURATION, percent(SPIN), percent(SPIN + TURN))
    style.text += "\n".join(animation(name, frames) for name, frames in tracks) + "\n"
    return ET.tostring(base, encoding="unicode") + "\n"


if __name__ == "__main__":
    result = build()
    with (MOTION / "OGOP-Cycle.svg").open("w", encoding="utf-8", newline="\n") as out:
        out.write(result)
