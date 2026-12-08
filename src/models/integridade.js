import { STATUS_AGENDAMENTO } from "./Agendamento";
import { formatarDataHora } from "../utils/formatarData";

export function encontrarProblemas({ agendamentos, servicos, usuarios }) {
  const servicoIds = new Set(servicos.map((s) => s.getId()));
  const usuarioIds = new Set(usuarios.map((u) => u.getId()));
  const problemas = [];
  for (const a of agendamentos) {
    const ref = `${a.cliente?.nome || "Sem cliente"} (${formatarDataHora(a.inicioPrevisto)})`;
    if (!servicoIds.has(a.servicoId)) problemas.push(`${ref}: o serviço não existe mais.`);
    if (!usuarioIds.has(a.executorId)) problemas.push(`${ref}: o responsável não foi encontrado.`);
    if (!a.inicioPrevisto || !a.fimPrevisto || a.fimPrevisto <= a.inicioPrevisto) problemas.push(`${ref}: horário inválido.`);
    if (a.status === STATUS_AGENDAMENTO.CONCLUIDO && !(a.execucao?.inicioReal && a.execucao?.fimReal)) {
      problemas.push(`${ref}: concluído sem os horários de execução.`);
    }
    if (a.status === STATUS_AGENDAMENTO.EM_ANDAMENTO && !a.execucao?.inicioReal) problemas.push(`${ref}: em andamento sem horário de início.`);
    if (a.status === STATUS_AGENDAMENTO.AGENDADO && a.execucao) problemas.push(`${ref}: agendado, mas já tem execução registrada.`);
  }
  return problemas;
}
