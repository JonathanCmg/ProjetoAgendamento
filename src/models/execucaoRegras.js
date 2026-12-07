import { STATUS_AGENDAMENTO } from "./Agendamento";
import { PERFIS } from "./perfis";

export function ehResponsavel(usuario, agendamento) {
  if (!usuario || !agendamento) return false;
  return usuario.id === agendamento.executorId || usuario.perfil === PERFIS.ADMINISTRADOR;
}

export function calcularTempoRealMin(inicioReal, fimReal) {
  return Math.max(0, Math.round((fimReal.getTime() - inicioReal.getTime()) / 60000));
}

export function calcularPrazoLimite(agendamento, servico) {
  if (!servico?.prazoMaximoMin || !agendamento?.inicioPrevisto) return null;
  return new Date(agendamento.inicioPrevisto.getTime() + servico.prazoMaximoMin * 60000);
}

export function estaAtrasado(agendamento, servico, agora = new Date()) {
  const limite = calcularPrazoLimite(agendamento, servico);
  if (!limite || agendamento.status === STATUS_AGENDAMENTO.CANCELADO) return false;
  if (agendamento.status === STATUS_AGENDAMENTO.CONCLUIDO) {
    return !!agendamento.execucao?.fimReal && agendamento.execucao.fimReal > limite;
  }
  return agora > limite;
}

export function validarInicio(agendamento, usuario) {
  const erros = [];
  if (!ehResponsavel(usuario, agendamento)) erros.push("Você não é o responsável por este serviço.");
  if (agendamento.status !== STATUS_AGENDAMENTO.AGENDADO) erros.push("Este serviço não está mais agendado.");
  return { ok: erros.length === 0, erros };
}

export function validarFinalizacao(agendamento, usuario, servico, dados = {}) {
  const erros = [];
  if (!ehResponsavel(usuario, agendamento)) erros.push("Você não é o responsável por este serviço.");
  if (agendamento.status !== STATUS_AGENDAMENTO.EM_ANDAMENTO) {
    erros.push("O serviço precisa ser iniciado antes de ser finalizado.");
  }
  const observacoes = dados.observacoes ?? agendamento.execucao?.observacoes ?? "";
  const fotos = dados.fotos ?? agendamento.execucao?.fotos ?? [];
  if (servico?.exigeDescricao && !observacoes.trim()) erros.push("Este serviço exige uma descrição.");
  if (servico?.exigeFotos && fotos.length === 0) erros.push("Este serviço exige ao menos uma fotografia.");
  return { ok: erros.length === 0, erros };
}

export function podeExcluir(agendamento) {
  return agendamento.status === STATUS_AGENDAMENTO.AGENDADO && !agendamento.execucao;
}
