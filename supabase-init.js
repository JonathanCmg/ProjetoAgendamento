
import { createClient } from "@supabase/supabase-js";
import { decode } from "base64-arraybuffer";
import { EXPO_PUBLIC_SUPABASE_KEY, EXPO_PUBLIC_SUPABASE_URL } from "./supabase-credentials";

const supabase = createClient(EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_KEY, {
    auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
    },
});

// arquivo = { uri, base64 }. Retorna a URL pública do arquivo enviado.
async function fileUpload(arquivo, nome = null, bucket = "fotos_execucao") {
    const ext = arquivo.uri.split(".").pop()?.toLowerCase() || "bin";
    const fileName = nome != null ? `${nome}.${ext}` : `${Date.now()}.${ext}`;
    const contentType = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : "application/octet-stream";

    const { data, error } = await supabase.storage
        .from(bucket)
        .upload(fileName, decode(arquivo.base64), {
            contentType,
            upsert: false, // nomes são únicos; assim só precisa de permissão de INSERT
        });

    if (error) throw error;

    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(data.path);
    return `${urlData.publicUrl}?t=${Date.now()}`;
}

export { supabase, fileUpload };