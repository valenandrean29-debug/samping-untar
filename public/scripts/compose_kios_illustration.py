"""Compose the existing twelve transparent kiosk illustrations over an empty road backdrop."""

from pathlib import Path
import struct
import zlib


ROOT = Path(__file__).resolve().parents[1]
BACKGROUND = ROOT / "public" / "pixel-kiosk-road-horizontal.png"
KIOSK_DIR = ROOT / "public" / "assets" / "sprites" / "kiosks"
OUTPUT = ROOT / "design-drafts" / "kios-samping-untar-12.png"
KIOSK_FILES = [
    "ayam-geybok-pixel.png", "ayam-bakar-ojo-lali-pixel.png",
    "kantin-sahera-pak-kirno-pixel.png", "sate-bang-dopir-pixel.png",
    "bakso-soto-larissa-bahari-pixel.png", "nasi-goreng-namura-pixel.png",
    "ayam-dedy-jaya-bang-bestie-pixel.png", "mie-yamin-samping-untar-1-pixel.png",
    "crisbar-pixel.png", "rm-sakato-jaya-pixel.png",
    "kedai-ayam-23-pixel.png", "kedai-nurlela-pixel.png",
]
STALL_WIDTH = 278
STALL_HEIGHT = 320


def paeth(a, b, c):
    p = a + b - c
    pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
    return a if pa <= pb and pa <= pc else b if pb <= pc else c


def read_png(path):
    data = path.read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError(f"Not a PNG: {path}")
    offset, chunks = 8, bytearray()
    width = height = depth = color_type = interlace = None
    while offset < len(data):
        length = struct.unpack(">I", data[offset:offset + 4])[0]
        kind, payload = data[offset + 4:offset + 8], data[offset + 8:offset + 8 + length]
        offset += length + 12
        if kind == b"IHDR":
            width, height, depth, color_type, _, _, interlace = struct.unpack(">IIBBBBB", payload)
        elif kind == b"IDAT":
            chunks.extend(payload)
        elif kind == b"IEND":
            break
    if depth != 8 or color_type not in (2, 6) or interlace:
        raise ValueError(f"Unsupported PNG encoding in {path}")
    bpp = 3 if color_type == 2 else 4
    stride = width * bpp
    raw = zlib.decompress(chunks)
    rows, previous, cursor = [], bytearray(stride), 0
    for _ in range(height):
        ft = raw[cursor]
        row = bytearray(raw[cursor + 1:cursor + 1 + stride])
        cursor += stride + 1
        for i in range(stride):
            left = row[i - bpp] if i >= bpp else 0
            up = previous[i]
            ul = previous[i - bpp] if i >= bpp else 0
            if ft == 1:
                row[i] = (row[i] + left) & 255
            elif ft == 2:
                row[i] = (row[i] + up) & 255
            elif ft == 3:
                row[i] = (row[i] + ((left + up) >> 1)) & 255
            elif ft == 4:
                row[i] = (row[i] + paeth(left, up, ul)) & 255
            elif ft != 0:
                raise ValueError(f"Unsupported filter {ft}")
        rows.append(row)
        previous = row
    return width, height, bpp, rows


def rgba_pixels(width, height, bpp, rows):
    out = bytearray(width * height * 4)
    for y, row in enumerate(rows):
        for x in range(width):
            src, dst = x * bpp, (y * width + x) * 4
            out[dst:dst + 3] = row[src:src + 3]
            out[dst + 3] = row[src + 3] if bpp == 4 else 255
    return out


def resize_nearest(src, sw, sh, dw, dh):
    out = bytearray(dw * dh * 4)
    for y in range(dh):
        sy = min(sh - 1, int((y + 0.5) * sh / dh))
        for x in range(dw):
            sx = min(sw - 1, int((x + 0.5) * sw / dw))
            si, di = (sy * sw + sx) * 4, (y * dw + x) * 4
            out[di:di + 4] = src[si:si + 4]
    return out


def composite(base, bw, bh, layer, lw, lh, left, top):
    for y in range(lh):
        dy = top + y
        if not 0 <= dy < bh:
            continue
        for x in range(lw):
            dx = left + x
            if not 0 <= dx < bw:
                continue
            si, di = (y * lw + x) * 4, (dy * bw + dx) * 4
            alpha = layer[si + 3]
            if alpha == 0:
                continue
            if alpha == 255:
                base[di:di + 4] = layer[si:si + 4]
            else:
                inverse = 255 - alpha
                for c in range(3):
                    base[di + c] = (layer[si + c] * alpha + base[di + c] * inverse) // 255
                base[di + 3] = 255


def write_png(path, width, height, pixels):
    raw = bytearray()
    stride = width * 4
    for y in range(height):
        raw.append(0)
        raw.extend(pixels[y * stride:(y + 1) * stride])

    def chunk(kind, payload):
        body = kind + payload
        return struct.pack(">I", len(payload)) + body + struct.pack(">I", zlib.crc32(body) & 0xffffffff)

    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(bytes(raw), 8))
    png += chunk(b"IEND", b"")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(png)


def main():
    width, height, bpp, rows = read_png(BACKGROUND)
    canvas = rgba_pixels(width, height, bpp, rows)

    # Keep all twelve storefronts equal-sized and tile two continuous rows around the plaza.
    for index, filename in enumerate(KIOSK_FILES):
        sw, sh, sbpp, srows = read_png(KIOSK_DIR / filename)
        source = rgba_pixels(sw, sh, sbpp, srows)
        layer = resize_nearest(source, sw, sh, STALL_WIDTH, STALL_HEIGHT)
        row, column = divmod(index, 6)
        left = round(column * width / 6 - (STALL_WIDTH - width / 6) / 2)
        top = 0 if row == 0 else height - STALL_HEIGHT
        composite(canvas, width, height, layer, STALL_WIDTH, STALL_HEIGHT, left, top)

    write_png(OUTPUT, width, height, canvas)
    print(f"Saved {OUTPUT} ({width}x{height}); placed {len(KIOSK_FILES)} equal-sized kiosks in two rows.")


if __name__ == "__main__":
    main()
