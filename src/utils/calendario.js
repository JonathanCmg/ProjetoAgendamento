export const inicioDoDia = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const somarDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const mesmoDia = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
export const inicioDaSemana = (d) => somarDias(inicioDoDia(d), -d.getDay());
export const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
export const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export function diasDoMes(ref) {
  const primeiro = new Date(ref.getFullYear(), ref.getMonth(), 1);
  const inicio = inicioDaSemana(primeiro);
  const ultimo = new Date(ref.getFullYear(), ref.getMonth() + 1, 0);
  const total = Math.ceil((ultimo.getDate() + primeiro.getDay()) / 7) * 7;
  return Array.from({ length: total }, (_, i) => somarDias(inicio, i));
}
