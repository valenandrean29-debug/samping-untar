"""Create animation-only kiosk PNGs by clearing border-connected ivory backdrops."""

from collections import deque
from pathlib import Path
import struct
import zlib


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public"
OUTPUT = SOURCE / "assets" / "sprites" / "kiosks"
KIOSKS = [
    "ayam-geybok-pixel.png",
    "ayam-bakar-ojo-lali-pixel.png",
    "kantin-sahera-pak-kirno-pixel.png",
    "sate-bang-dopir-pixel.png",
    "bakso-soto-larissa-bahari-pixel.png",
    "nasi-goreng-namura-pixel.png",
    "ayam-dedy-jaya-bang-bestie-pixel.png",
    "mie-yamin-samping-untar-1-pixel.png",
    "crisbar-pixel.png",
    "rm-sakato-jaya-pixel.png",
    "kedai-ayam-23-pixel.png",
    "kedai-nurlela-pixel.png",
]


def read_rgb_png(path):
    data = path.read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError(f"Not a PNG: {path}")
    offset = 8
    compressed = bytearray()
    width = height = bit_depth = color_type = interlace = None
    while offset < len(data):
        length = struct.unpack(">I", data[offset:offset + 4])[0]
        kind = data[offset + 4:offset + 8]
        payload = data[offset + 8:offset + 8 + length]
        offset += length + 12
        if kind == b"IHDR":
            width, height, bit_depth, color_type, _compression, _filter, interlace = struct.unpack(">IIBBBBB", payload)
        elif kind == b"IDAT":
            compressed.extend(payload)
        elif kind == b"IEND":
            break
    if (bit_depth, color_type, interlace) != (8, 2, 0):
        raise ValueError(f"Expected non-interlaced 8-bit RGB PNG, got {bit_depth=}, {color_type=}, {interlace=}")

    packed = zlib.decompress(compressed)
    stride = width * 3
    rows = []
    previous = bytearray(stride)
    cursor = 0

    def paeth(a, b, c):
        p = a + b - c
        pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
        return a if pa <= pb and pa <= pc else b if pb <= pc else c

    for _ in range(height):
        filter_type = packed[cursor]
        cursor += 1
        row = bytearray(packed[cursor:cursor + stride])
        cursor += stride
        if filter_type == 1:
            for i in range(3, stride):
                row[i] = (row[i] + row[i - 3]) & 255
        elif filter_type == 2:
            for i in range(stride):
                row[i] = (row[i] + previous[i]) & 255
        elif filter_type == 3:
            for i in range(stride):
                left = row[i - 3] if i >= 3 else 0
                row[i] = (row[i] + ((left + previous[i]) >> 1)) & 255
        elif filter_type == 4:
            for i in range(stride):
                left = row[i - 3] if i >= 3 else 0
                up = previous[i]
                upper_left = previous[i - 3] if i >= 3 else 0
                row[i] = (row[i] + paeth(left, up, upper_left)) & 255
        elif filter_type != 0:
            raise ValueError(f"Unsupported PNG filter: {filter_type}")
        rows.append(row)
        previous = row
    return width, height, rows


def background_pixel(row, x):
    i = x * 3
    red, green, blue = row[i], row[i + 1], row[i + 2]
    return min(red, green, blue) >= 160 and max(red, green, blue) - min(red, green, blue) <= 105 and (red + green + blue) / 3 >= 205


def clear_backdrop(width, height, rows):
    total = width * height
    transparent = bytearray(total)
    queue = deque()

    def seed(x, y):
        index = y * width + x
        if not transparent[index] and background_pixel(rows[y], x):
            transparent[index] = 1
            queue.append(index)

    for x in range(width):
        seed(x, 0)
        seed(x, height - 1)
    for y in range(height):
        seed(0, y)
        seed(width - 1, y)

    while queue:
        index = queue.popleft()
        x, y = index % width, index // width
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1),
                       (x - 1, y - 1), (x + 1, y - 1), (x - 1, y + 1), (x + 1, y + 1)):
            if 0 <= nx < width and 0 <= ny < height:
                next_index = ny * width + nx
                if not transparent[next_index] and background_pixel(rows[ny], nx):
                    transparent[next_index] = 1
                    queue.append(next_index)

    return transparent


def write_rgba_png(path, width, height, rows, transparent):
    raw = bytearray()
    for y, row in enumerate(rows):
        raw.append(0)
        mask_start = y * width
        for x in range(width):
            color_start = x * 3
            raw.extend(row[color_start:color_start + 3])
            raw.append(0 if transparent[mask_start + x] else 255)

    def chunk(kind, payload):
        body = kind + payload
        return struct.pack(">I", len(payload)) + body + struct.pack(">I", zlib.crc32(body) & 0xffffffff)

    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(bytes(raw), 8))
    png += chunk(b"IEND", b"")
    path.write_bytes(png)


def crop_to_opaque(width, height, rows, transparent, padding=10):
    left, top, right, bottom = width, height, -1, -1
    for y in range(height):
        row_start = y * width
        for x in range(width):
            if not transparent[row_start + x]:
                left, top = min(left, x), min(top, y)
                right, bottom = max(right, x), max(bottom, y)
    left, top = max(0, left - padding), max(0, top - padding)
    right, bottom = min(width - 1, right + padding), min(height - 1, bottom + padding)
    cropped_width, cropped_height = right - left + 1, bottom - top + 1
    cropped_rows = [row[left * 3:(right + 1) * 3] for row in rows[top:bottom + 1]]
    cropped_mask = bytearray(cropped_width * cropped_height)
    for y in range(cropped_height):
        start = (top + y) * width + left
        cropped_mask[y * cropped_width:(y + 1) * cropped_width] = transparent[start:start + cropped_width]
    return cropped_width, cropped_height, cropped_rows, cropped_mask


def resize_nearest(width, height, rows, transparent, max_dimension=512):
    if max(width, height) <= max_dimension:
        return width, height, rows, transparent
    scale = max_dimension / max(width, height)
    out_width, out_height = round(width * scale), round(height * scale)
    out_rows, out_mask = [], bytearray(out_width * out_height)
    for y in range(out_height):
        source_y = min(height - 1, int((y + 0.5) * height / out_height))
        row, out_row = rows[source_y], bytearray(out_width * 3)
        for x in range(out_width):
            source_x = min(width - 1, int((x + 0.5) * width / out_width))
            source_i, out_i = source_x * 3, x * 3
            out_row[out_i:out_i + 3] = row[source_i:source_i + 3]
            out_mask[y * out_width + x] = transparent[source_y * width + source_x]
        out_rows.append(out_row)
    return out_width, out_height, out_rows, out_mask


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for filename in KIOSKS:
        width, height, rows = read_rgb_png(SOURCE / filename)
        transparent = clear_backdrop(width, height, rows)
        width, height, rows, transparent = crop_to_opaque(width, height, rows, transparent)
        width, height, rows, transparent = resize_nearest(width, height, rows, transparent)
        target = OUTPUT / filename
        write_rgba_png(target, width, height, rows, transparent)
        cleared = sum(transparent)
        print(f"{filename}: transparent backdrop; cropped asset is {width}×{height} ({cleared / (width * height):.1%} alpha) -> {target.name}")


if __name__ == "__main__":
    main()
