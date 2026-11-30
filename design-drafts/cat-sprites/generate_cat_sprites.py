"""Generate transparent 4-direction, 4-frame pixel cat sprite sheets."""

from pathlib import Path
import json
import struct
import zlib


OUT = Path(__file__).resolve().parent
FRAME_W, FRAME_H, FRAMES = 40, 40, 4
DIRECTIONS = ("down", "left", "right", "up")


class Pixels:
    def __init__(self, width, height):
        self.width, self.height = width, height
        self.data = bytearray(width * height * 4)

    def pixel(self, x, y, color):
        if 0 <= x < self.width and 0 <= y < self.height:
            i = (y * self.width + x) * 4
            self.data[i:i + 4] = bytes(color)

    def rect(self, x1, y1, x2, y2, color):
        for y in range(y1, y2 + 1):
            for x in range(x1, x2 + 1):
                self.pixel(x, y, color)

    def poly(self, points, color):
        for y in range(min(p[1] for p in points), max(p[1] for p in points) + 1):
            intersections = []
            for i, (x1, y1) in enumerate(points):
                x2, y2 = points[(i + 1) % len(points)]
                if y1 == y2 or not min(y1, y2) <= y < max(y1, y2):
                    continue
                intersections.append(round(x1 + (y - y1) * (x2 - x1) / (y2 - y1)))
            intersections.sort()
            for left, right in zip(intersections[::2], intersections[1::2]):
                self.rect(left, y, right, y, color)

    def save(self, path):
        raw = bytearray()
        stride = self.width * 4
        for y in range(self.height):
            raw.append(0)
            raw.extend(self.data[y * stride:(y + 1) * stride])

        def chunk(kind, payload):
            body = kind + payload
            return struct.pack(">I", len(payload)) + body + struct.pack(">I", zlib.crc32(body) & 0xffffffff)

        png = b"\x89PNG\r\n\x1a\n"
        png += chunk(b"IHDR", struct.pack(">IIBBBBB", self.width, self.height, 8, 6, 0, 0, 0))
        png += chunk(b"IDAT", zlib.compress(bytes(raw), 9))
        png += chunk(b"IEND", b"")
        path.write_bytes(png)


CATS = {
    "black-cat": {
        "name": "Kucing Hitam",
        "base": (38, 39, 50, 255), "outline": (20, 21, 31, 255),
        "light": (78, 84, 105, 255), "shadow": (28, 29, 39, 255),
        "eye": (255, 209, 91, 255), "inner_ear": (201, 111, 130, 255),
        "nose": (232, 146, 162, 255), "muzzle": (160, 155, 162, 255),
    },
    "orange-cat": {
        "name": "Kucing Oren",
        "base": (222, 112, 43, 255), "outline": (103, 54, 39, 255),
        "light": (247, 164, 72, 255), "shadow": (177, 76, 39, 255),
        "eye": (116, 166, 74, 255), "inner_ear": (224, 126, 126, 255),
        "nose": (232, 139, 144, 255), "muzzle": (255, 222, 166, 255),
    },
}


def draw_tail(c, x, y, cat, direction, frame):
    p = cat
    sway = (-1, 0, 1, 0)[frame]
    if direction == "down":
        path = [(x + 23, y + 25), (x + 27 + sway, y + 23), (x + 29 + sway, y + 19), (x + 29 + sway, y + 16)]
    elif direction == "up":
        path = [(x + 15, y + 27), (x + 12 + sway, y + 30), (x + 8 + sway, y + 31), (x + 6 + sway, y + 28)]
    elif direction == "left":
        path = [(x + 22, y + 25), (x + 27 + sway, y + 25), (x + 30 + sway, y + 21), (x + 30 + sway, y + 17)]
    else:
        path = [(x + 17, y + 25), (x + 12 + sway, y + 25), (x + 9 + sway, y + 21), (x + 9 + sway, y + 17)]
    for (x1, y1), (x2, y2) in zip(path, path[1:]):
        c.rect(min(x1, x2) - 1, min(y1, y2) - 1, max(x1, x2) + 1, max(y1, y2) + 1, p["outline"])
        c.pixel(x2, y2, p["base"])
    for px, py in path:
        c.pixel(px, py, p["light"])
    if cat is CATS["orange-cat"]:
        c.pixel(path[1][0], path[1][1], p["outline"])


def draw_cat(c, ox, oy, cat, direction, frame):
    p = cat
    bob = 1 if frame in (1, 3) else 0
    x, y = ox, oy + bob
    # Ground shadow and expressive tail sit behind the body.
    c.rect(x + 9, y + 35, x + 29, y + 36, (42, 38, 44, 65))
    draw_tail(c, x, y, cat, direction, frame)

    # Alternating paws make the four frames read as a continuous walk loop.
    step = {0: 0, 1: 2, 2: 0, 3: -2}[frame]
    if direction in ("down", "up"):
        c.rect(x + 10 + step, y + 28, x + 15 + step, y + 34, p["outline"])
        c.rect(x + 21 - step, y + 28, x + 26 - step, y + 34, p["outline"])
        c.rect(x + 11 + step, y + 29, x + 14 + step, y + 33, p["base"])
        c.rect(x + 22 - step, y + 29, x + 25 - step, y + 33, p["base"])
    else:
        c.rect(x + 11 + step, y + 28, x + 17 + step, y + 34, p["outline"])
        c.rect(x + 19 - step, y + 28, x + 25 - step, y + 34, p["outline"])
        c.rect(x + 12 + step, y + 29, x + 16 + step, y + 33, p["base"])
        c.rect(x + 20 - step, y + 29, x + 24 - step, y + 33, p["base"])

    # Compact body with darker outline and a bright pixel highlight.
    c.poly([(x + 8, y + 18), (x + 11, y + 15), (x + 24, y + 15),
            (x + 28, y + 19), (x + 29, y + 27), (x + 25, y + 31),
            (x + 11, y + 31), (x + 7, y + 27)], p["outline"])
    c.poly([(x + 10, y + 19), (x + 12, y + 17), (x + 23, y + 17),
            (x + 26, y + 20), (x + 27, y + 26), (x + 24, y + 29),
            (x + 12, y + 29), (x + 9, y + 26)], p["base"])
    c.rect(x + 12, y + 20, x + 14, y + 22, p["light"])

    # Head and pointed ears. Side views shift the muzzle toward the facing direction.
    head_shift = -2 if direction == "left" else 2 if direction == "right" else 0
    hx = x + head_shift
    c.poly([(hx + 8, y + 13), (hx + 8, y + 7), (hx + 12, y + 10),
            (hx + 19, y + 10), (hx + 23, y + 7), (hx + 24, y + 13),
            (hx + 24, y + 21), (hx + 20, y + 24), (hx + 12, y + 24),
            (hx + 8, y + 21)], p["outline"])
    c.poly([(hx + 10, y + 13), (hx + 10, y + 9), (hx + 13, y + 12),
            (hx + 19, y + 12), (hx + 22, y + 9), (hx + 22, y + 14),
            (hx + 22, y + 20), (hx + 19, y + 22), (hx + 13, y + 22),
            (hx + 10, y + 20)], p["base"])
    c.pixel(hx + 11, y + 11, p["inner_ear"])
    c.pixel(hx + 21, y + 11, p["inner_ear"])

    if direction == "down":
        c.rect(hx + 12, y + 15, hx + 13, y + 16, p["eye"])
        c.rect(hx + 19, y + 15, hx + 20, y + 16, p["eye"])
        c.rect(hx + 15, y + 18, hx + 17, y + 19, p["muzzle"])
        c.pixel(hx + 16, y + 18, p["nose"])
        c.pixel(hx + 11, y + 18, p["muzzle"])
        c.pixel(hx + 21, y + 18, p["muzzle"])
    elif direction == "left":
        c.pixel(hx + 11, y + 15, p["eye"])
        c.rect(hx + 9, y + 18, hx + 12, y + 19, p["muzzle"])
        c.pixel(hx + 9, y + 18, p["nose"])
    elif direction == "right":
        c.pixel(hx + 21, y + 15, p["eye"])
        c.rect(hx + 21, y + 18, hx + 24, y + 19, p["muzzle"])
        c.pixel(hx + 24, y + 18, p["nose"])

    # Tabby markings make the orange cat distinct from the black one in every view.
    if cat is CATS["orange-cat"]:
        if direction in ("down", "up"):
            for tx in (14, 17, 20):
                c.rect(hx + tx, y + 12, hx + tx, y + 13, p["outline"])
            c.pixel(x + 15, y + 20, p["outline"])
            c.pixel(x + 20, y + 23, p["outline"])
        else:
            c.rect(hx + 16, y + 12, hx + 18, y + 13, p["outline"])
            c.pixel(x + 17, y + 20, p["outline"])


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for filename, cat in CATS.items():
        sheet = Pixels(FRAME_W * FRAMES, FRAME_H * len(DIRECTIONS))
        for row, direction in enumerate(DIRECTIONS):
            for frame in range(FRAMES):
                draw_cat(sheet, frame * FRAME_W, row * FRAME_H, cat, direction, frame)
        sheet.save(OUT / f"{filename}.png")

    manifest = {
        "frameWidth": FRAME_W,
        "frameHeight": FRAME_H,
        "framesPerDirection": FRAMES,
        "directions": {name: index for index, name in enumerate(DIRECTIONS)},
        "frameIndex": "directionRow * 4 + walkFrame",
        "walkFrames": [0, 1, 2, 3],
        "cats": [{"file": f"{key}.png", "name": value["name"]} for key, value in CATS.items()],
    }
    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    (OUT / "README.md").write_text(
        "# Sprite kucing pixel\n\n"
        "Dua sprite sheet PNG transparan: kucing hitam dan kucing oren. Setiap sheet berukuran 160×160 px; "
        "frame 40×40 px. Baris berurutan bawah, kiri, kanan, atas; kolom berisi empat frame langkah.\n"
        "Gunakan nearest-neighbor scaling supaya pikselnya tetap tajam. Detail nama dan urutan frame ada di `manifest.json`.\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
