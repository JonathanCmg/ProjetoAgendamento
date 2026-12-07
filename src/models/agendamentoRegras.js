import { STATUS_AGENDAMENTO } from "./Agendamento";

export const fimPrevisto = (inicio, servico) => new Date(inicio.getTime() + servico.duracaoEstimadaMin * 60000);

export const sobrepoe = (inicioA, fimA, inicioB, fimB) => inicioA < fimB && inicioB < fimA;

export function acharConflito(inicio, fim, agendamentosDoExecutor, ignorarId = null) {
  return (
    agendamentosDoExecutor.find(
      (a) =>
        a.getId() !== ignorarId &&
        a.status !== STATUS_AGENDAMENTO.CANCELADO &&
        a.inicioPrevisto &&
        a.fimPrevisto &&
        sobrepoe(inicio, fim, a.inicioPrevisto, a.fimPrevisto)
    ) ?? null
  );
}

export const podeEditar = (ag) => ag.status === STATUS_AGENDAMENTO.AGENDADO && !ag.execucao;

export function idsEmConflito(agendamentos) {
  const ativos = agendamentos.filter((a) => a.status !== STATUS_AGENDAMENTO.CANCELADO && a.inicioPrevisto && a.fimPrevisto);
  const ids = new Set();
  for (let i = 0; i < ativos.length; i++) {
    for (let j = i + 1; j < ativos.length; j++) {
      const a = ativos[i], b = ativos[j];
      if (a.executorId === b.executorId && sobrepoe(a.inicioPrevisto, a.fimPrevisto, b.inicioPrevisto, b.fimPrevisto)) {
        ids.add(a.getId());
        ids.add(b.getId());
      }
    }
  }
  return ids;
}
