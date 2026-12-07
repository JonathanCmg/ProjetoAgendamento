export async function fetchComTimeout(url, ms = 10000) {
  if (!url.startsWith("https://")) throw new Error("Somente conexões HTTPS são permitidas.");
  const controlador = new AbortController();
  const limite = setTimeout(() => controlador.abort(), ms);
  try {
    return await fetch(url, { signal: controlador.signal });
  } finally {
    clearTimeout(limite);
  }
}
