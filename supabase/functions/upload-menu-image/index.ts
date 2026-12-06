import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "jsr:@supabase/server@^1";
import { randomUUID } from "node:crypto";

const MAX_FILE_SIZE = 6 * 1024 * 1024;
const ALLOWED_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};
const ALLOWED_KIOSKS = new Set([
  "ayam-dedy-jaya",
  "ayam-geybok",
  "chicken-dinner",
  "cemilan-mama-boyen",
  "crisbar",
  "dkriuk-tanjung-gedong",
  "kedai-ayam-23",
  "kedai-nurlela",
  "larissa-bahari",
  "mie-yamin",
  "namura",
  "ojolali",
  "nasi-goreng-pakde-har",
  "kantin-sahera-pak-kirno",
  "sate-bang-dopir",
  "soto-tangkar-imam",
]);

async function hasValidImageSignature(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());

  if (file.type === "image/png") {
    return [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte);
  }
  if (file.type === "image/jpeg") {
    return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  }
  if (file.type === "image/webp") {
    return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF"
      && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  }
  return false;
}

export default {
  fetch: withSupabase({ auth: "publishable" }, async (req, { supabase }) => {
    let formData: FormData;

    try {
      formData = await req.formData();
    } catch {
      return Response.json({ error: "Format unggahan tidak valid." }, { status: 400 });
    }

    const file = formData.get("file");
    const kiosk = formData.get("kiosk");

    if (!(file instanceof File)) {
      return Response.json({ error: "File gambar tidak ditemukan." }, { status: 400 });
    }

    if (typeof kiosk !== "string" || !ALLOWED_KIOSKS.has(kiosk)) {
      return Response.json({ error: "Identitas kios tidak valid." }, { status: 400 });
    }

    const extension = ALLOWED_TYPES[file.type];
    if (!extension) {
      return Response.json(
        { error: "Tipe file harus PNG, JPEG, atau WebP." },
        { status: 415 },
      );
    }

    if (file.size === 0) {
      return Response.json({ error: "File gambar kosong." }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return Response.json({ error: "Ukuran file maksimal 6 MB." }, { status: 413 });
    }

    if (!(await hasValidImageSignature(file))) {
      return Response.json(
        { error: "Isi file tidak sesuai dengan format gambar yang dipilih." },
        { status: 415 },
      );
    }

    const filePath = `submissions/${kiosk}/${randomUUID()}.${extension}`;
    const { data, error } = await supabase.storage
      .from("gambar_menu")
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      return Response.json({ error: error.message }, { status: 500 });
    }

    return Response.json({ data }, { status: 201 });
  }),
};
