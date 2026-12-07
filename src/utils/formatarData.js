const dois = (n) => String(n).padStart(2, "0");

export const formatarHora = (d) => (d ? `${dois(d.getHours())}:${dois(d.getMinutes())}` : "--:--");
export const formatarData = (d) => (d ? `${dois(d.getDate())}/${dois(d.getMonth() + 1)}/${d.getFullYear()}` : "-");
export const formatarDataHora = (d) => (d ? `${formatarData(d)} ${formatarHora(d)}` : "-");

export function formatarDuracao(min) {
  if (min == null) return "-";
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}h ${dois(m)}min` : `${m} min`;
}

export function fimDoDia(d) {
  const f = new Date(d);
  f.setHours(23, 59, 59, 999);
  return f;
}

export function formatarEndereco(e) {
  if (!e) return "";
  const rua = [e.logradouro, e.numero].filter(Boolean).join(", ");
  return [rua, e.cidade].filter(Boolean).join(" - ");
}

export const ROTULOS_STATUS = {
  agendado: "Agendado",
  em_andamento: "Em andamento",
  concluido: "Concluído",
  cancelado: "Cancelado",
};

export function lerDataHora(textoData, textoHora) {
  const d = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(textoData.trim());
  const h = /^(\d{2}):(\d{2})$/.exec(textoHora.trim());
  if (!d || !h) return null;
  const data = new Date(+d[3], +d[2] - 1, +d[1], +h[1], +h[2]);
  const valido = data.getDate() === +d[1] && data.getMonth() === +d[2] - 1 && +h[1] < 24 && +h[2] < 60;
  return valido ? data : null;
}
