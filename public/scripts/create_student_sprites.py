"""Prepare the provided 4x4 student sheets as transparent Phaser spritesheets."""

from collections import deque
from pathlib import Path
import json
import statistics
import struct
import zlib


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "design-drafts" / "student-sprite-sources"
OUT = ROOT / "public" / "assets" / "sprites" / "students"
FRAME = 40
DIRECTIONS = ("down", "left", "right", "up")
SOURCE_ROWS = (0, 1, 3, 2)  # Input sheets are ordered down, left, up, right.

SHEETS = (
    ("male-spiky.png", "student-male-short-part.png", "Cowok — rambut pendek berdiri"),
    ("male-wavy.png", "student-male-wavy.png", "Cowok — rambut bergelombang"),
    ("female-ponytail.png", "student-female-ponytail.png", "Cewek — rambut dikuncir"),
    ("female-long-hair.png", "student-female-bob.png", "Cewek — rambut panjang bergelombang"),
)


def read_png(path):
    data = path.read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError(f"Bukan PNG: {path}")
    pos = 8
    compressed = bytearray()
    while pos < len(data):
        size = struct.unpack(">I", data[pos:pos + 4])[0]
        kind = data[pos + 4:pos + 8]
        payload = data[pos + 8:pos + 8 + size]
        pos += size + 12
        if kind == b"IHDR":
            width, height, depth, color_type, compression, filtering, interlace = struct.unpack(">IIBBBBB", payload)
            if depth != 8 or color_type not in (2, 6) or interlace != 0:
                raise ValueError(f"Format PNG tidak didukung: {path}")
            channels = 3 if color_type == 2 else 4
        elif kind == b"IDAT":
            compressed.extend(payload)
        elif kind == b"IEND":
            break

    raw = zlib.decompress(compressed)
    stride = width * channels
    pixels = bytearray(height * stride)
    offset = 0
    for y in range(height):
        filter_type = raw[offset]
        offset += 1
        row = bytearray(raw[offset:offset + stride])
        offset += stride
        previous = pixels[(y - 1) * stride:y * stride] if y else bytearray(stride)
        for i in range(stride):
            left = row[i - channels] if i >= channels else 0
            above = previous[i]
            upper_left = previous[i - channels] if i >= channels else 0
            if filter_type == 1:
                row[i] = (row[i] + left) & 255
            elif filter_type == 2:
                row[i] = (row[i] + above) & 255
            elif filter_type == 3:
                row[i] = (row[i] + ((left + above) // 2)) & 255
            elif filter_type == 4:
                p = left + above - upper_left
                pa, pb, pc = abs(p - left), abs(p - above), abs(p - upper_left)
                predictor = left if pa <= pb and pa <= pc else above if pb <= pc else upper_left
                row[i] = (row[i] + predictor) & 255
            elif filter_type != 0:
                raise ValueError(f"Filter PNG tidak didukung: {filter_type}")
        pixels[y * stride:(y + 1) * stride] = row

    if channels == 4:
        rgba = pixels
    else:
        rgba = bytearray(width * height * 4)
        for source_i in range(0, len(pixels), 3):
            target_i = source_i // 3 * 4
            rgba[target_i:target_i + 3] = pixels[source_i:source_i + 3]
            rgba[target_i + 3] = 255
    return width, height, rgba


def png_chunk(kind, payload):
    body = kind + payload
    return struct.pack(">I", len(payload)) + body + struct.pack(">I", zlib.crc32(body) & 0xffffffff)


def write_png(path, width, height, rgba):
    raw = bytearray()
    stride = width * 4
    for y in range(height):
        raw.append(0)
        raw.extend(rgba[y * stride:(y + 1) * stride])
    png = b"\x89PNG\r\n\x1a\n"
    png += png_chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0))
    png += png_chunk(b"IDAT", zlib.compress(bytes(raw), 9))
    png += png_chunk(b"IEND", b"")
    path.write_bytes(png)


def projection_groups(values, threshold=5, join_gap=24):
    groups = []
    start = None
    last = None
    for index, value in enumerate(values):
        if value > threshold:
            if start is None:
                start = index
            last = index
        elif start is not None and index - last > join_gap:
            groups.append((start, last))
            start = last = None
    if start is not None:
        groups.append((start, last))
    return groups


def find_grid(width, height, rgba):
    row_counts = [0] * height
    col_counts = [0] * width
    for y in range(height):
        for x in range(width):
            i = (y * width + x) * 4
            if max(rgba[i], rgba[i + 1], rgba[i + 2]) > 32:
                row_counts[y] += 1
                col_counts[x] += 1
    rows = projection_groups(row_counts)
    cols = projection_groups(col_counts, join_gap=12)
    if len(rows) != 4 or len(cols) != 4:
        raise ValueError(f"Grid 4x4 tidak terdeteksi: {width}x{height}, rows={rows}, cols={cols}")
    row_centers = [(a + b) / 2 for a, b in rows]
    col_centers = [(a + b) / 2 for a, b in cols]
    frame_h = round(statistics.median(b - a for a, b in zip(row_centers, row_centers[1:])))
    frame_w = round(statistics.median(b - a for a, b in zip(col_centers, col_centers[1:])))
    x0 = round(col_centers[0] - frame_w / 2)
    y0 = round(row_centers[0] - frame_h / 2)
    return x0, y0, frame_w, frame_h


def remove_connected_background(width, height, rgba):
    """Make near-black background transparent while retaining enclosed black linework."""
    count = width * height
    background = bytearray(count)
    queue = deque()

    def is_background(index):
        i = index * 4
        return max(rgba[i], rgba[i + 1], rgba[i + 2]) <= 28

    def add(index):
        if not background[index] and is_background(index):
            background[index] = 1
            queue.append(index)

    for x in range(width):
        add(x)
        add((height - 1) * width + x)
    for y in range(height):
        add(y * width)
        add(y * width + width - 1)

    while queue:
        index = queue.popleft()
        x, y = index % width, index // width
        if x > 0:
            add(index - 1)
        if x + 1 < width:
            add(index + 1)
        if y > 0:
            add(index - width)
        if y + 1 < height:
            add(index + width)

    # Keep one antialiased edge pixel where a dark outline touches the background.
    preserve = bytearray(count)
    for index, removed in enumerate(background):
        if not removed:
            continue
        x, y = index % width, index // width
        for ny in range(max(0, y - 1), min(height, y + 2)):
            for nx in range(max(0, x - 1), min(width, x + 2)):
                if not background[ny * width + nx]:
                    preserve[index] = 1
                    break
            if preserve[index]:
                break
    for index, removed in enumerate(background):
        if removed and not preserve[index]:
            rgba[index * 4 + 3] = 0
    return rgba


def resize_nearest(width, height, rgba, target_w, target_h):
    scale = min(target_w / width, target_h / height)
    out_w, out_h = round(width * scale), round(height * scale)
    resized = bytearray(out_w * out_h * 4)
    for y in range(out_h):
        source_y = min(height - 1, int(y / scale))
        for x in range(out_w):
            source_x = min(width - 1, int(x / scale))
            src = (source_y * width + source_x) * 4
            dst = (y * out_w + x) * 4
            resized[dst:dst + 4] = rgba[src:src + 4]
    return out_w, out_h, resized


def prepare_sheet(source_path, output_path):
    width, height, source = read_png(source_path)
    grid_x, grid_y, cell_w, cell_h = find_grid(width, height, source)
    sheet = bytearray(FRAME * 4 * FRAME * 4 * 4)
    sheet_width = FRAME * 4
    for out_row, source_row in enumerate(SOURCE_ROWS):
        for col in range(4):
            x0, y0 = grid_x + col * cell_w, grid_y + source_row * cell_h
            frame = bytearray(cell_w * cell_h * 4)
            for y in range(cell_h):
                source_y = y0 + y
                if not 0 <= source_y < height:
                    continue
                for x in range(cell_w):
                    source_x = x0 + x
                    if 0 <= source_x < width:
                        src = (source_y * width + source_x) * 4
                        dst = (y * cell_w + x) * 4
                        frame[dst:dst + 4] = source[src:src + 4]
            frame = remove_connected_background(cell_w, cell_h, frame)
            scaled_w, scaled_h, scaled = resize_nearest(cell_w, cell_h, frame, FRAME, FRAME)
            dx = (FRAME - scaled_w) // 2
            dy = FRAME - scaled_h  # Keep the feet aligned across frames.
            padded = bytearray(FRAME * FRAME * 4)
            for y in range(scaled_h):
                src = y * scaled_w * 4
                dst = ((dy + y) * FRAME + dx) * 4
                padded[dst:dst + scaled_w * 4] = scaled[src:src + scaled_w * 4]
            for y in range(FRAME):
                src = y * FRAME * 4
                dst = ((out_row * FRAME + y) * sheet_width + col * FRAME) * 4
                sheet[dst:dst + FRAME * 4] = padded[src:src + FRAME * 4]
    write_png(output_path, sheet_width, FRAME * 4, sheet)
    return {"source": source_path.name, "frameWidth": cell_w, "frameHeight": cell_h}


def make_preview():
    sheet_size = FRAME * 4
    preview_tile = sheet_size * 2
    size = preview_tile * 2
    preview = bytearray((249, 244, 233, 255) * (size * size))
    for index, (_, output, _) in enumerate(SHEETS):
        width, height, sheet = read_png(OUT / output)
        scaled_w, scaled_h, scaled = resize_nearest(width, height, sheet, preview_tile, preview_tile)
        offset_x = (index % 2) * preview_tile
        offset_y = (index // 2) * preview_tile
        for y in range(scaled_h):
            for x in range(scaled_w):
                src = (y * scaled_w + x) * 4
                if scaled[src + 3] == 0:
                    continue
                dst = ((offset_y + y) * size + offset_x + x) * 4
                preview[dst:dst + 4] = scaled[src:src + 4]
    write_png(OUT / "student-sprites-preview.png", size, size, preview)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for source_name, output_name, _label in SHEETS:
        source_path = SOURCE / source_name
        if not source_path.exists():
            raise FileNotFoundError(f"Sumber sprite tidak ditemukan: {source_path}")
        print(output_name, prepare_sheet(source_path, OUT / output_name))
    make_preview()

    manifest = {
        "frameWidth": FRAME,
        "frameHeight": FRAME,
        "framesPerDirection": 4,
        "directions": {name: index for index, name in enumerate(DIRECTIONS)},
        "students": [
            {"file": output, "label": label, "gender": "male" if output.startswith("student-male-") else "female"}
            for _, output, label in SHEETS
        ],
        "phaserFrameIndex": "directionRow * 4 + walkFrame",
        "sourceDirectionOrder": ["down", "left", "up", "right"],
        "resamplingMethod": "nearest-neighbor",
        "walkLoop": [0, 1, 2, 3],
        "idleFrame": 0,
    }
    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    (OUT / "README.md").write_text(
        "# Sprite mahasiswa pixel\n\n"
        "Empat sprite sheet berasal dari ilustrasi yang disediakan. Latar hitam telah dibuat transparan; "
        "tiap sheet berukuran 160×160 px dengan frame 40×40 px, mengikuti format sprite kucing.\n\n"
        "- Baris keluaran: bawah, kiri, kanan, atas. Urutan baris sumber: bawah, kiri, atas, kanan.\n"
        "- Setiap baris memiliki 4 frame langkah.\n"
        "- Frame dikecilkan dengan nearest-neighbor supaya tepi pixel tetap tajam.\n"
        "- Jalankan `python scripts/create_student_sprites.py` untuk membuat ulang dari sumber di `design-drafts/student-sprite-sources/`.\n"
        "- Rincian nama file dan indeks frame ada di `manifest.json`.\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
