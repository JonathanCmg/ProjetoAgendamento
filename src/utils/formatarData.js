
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