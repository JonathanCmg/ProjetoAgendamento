import { onSnapshot } from "firebase/firestore";
import { STATUS_AGENDAMENTO } from "../models/Agendamento";
import { acharConflito, podeEditar } from "../models/agendamentoRegras";
import { novoEvento } from "../models/historico";
import { TIPOS_NOTIFICACAO } from "../models/Notificacao";
import { exigirPermissao, PERMISSOES } from "../models/permissoes";
import AgendamentoRepository from "../repositories/AgendamentoRepository";
import { formatarDataHora } from "../utils/formatarData";
import { tamanhoOk } from "../utils/mascaras";
import { notificar } from "./notificacaoService";

export async function listarAgendamentos(empresaId) {
  const lista = await new AgendamentoRepository(empresaId).listarTodos();
  return lista.sort((a, b) => (a.inicioPrevisto ?? 0) - (b.inicioPrevisto ?? 0));
}

export async function salvarAgendamento(usuario, agendamento) {
  exigirPermissao(usuario, PERMISSOES.GERENCIAR_AGENDAMENTOS, usuario.empresaId);
  if (!agendamento.servicoId) throw new Error("Escolha o serviço.");
  if (!agendamento.executorId) throw new Error("Escolha o funcionário responsável.");
  if (!agendamento.inicioPrevisto) throw new Error("Escolha a data e a hora do serviço.");
  if (!agendamento.cliente.nome.trim()) throw new Error("Informe o nome do cliente.");
  if (!agendamento.endereco.logradouro.trim()) throw new Error("Informe o endereço.");
  if (!tamanhoOk(agendamento.cliente.cpf, 11)) throw new Error("CPF incompleto.");
  if (!tamanhoOk(agendamento.cliente.telefone, 10, 11)) throw new Error("Telefone incompleto.");
  if (!tamanhoOk(agendamento.endereco.cep, 8)) throw new Error("CEP incompleto.");

  const repo = new AgendamentoRepository(usuario.empresaId);
  const novo = !agendamento.getId();
  let atual = null;
  if (novo) {
    agendamento.criadoPorId = usuario.id;
  } else {
    atual = await repo.buscarId(agendamento.getId());
    if (!atual || !podeEditar(atual)) throw new Error("Este agendamento não pode mais ser alterado.");
  }

  const doExecutor = await repo.buscarPorCampo("executorId", "==", agendamento.executorId);
  const conflito = acharConflito(agendamento.inicioPrevisto, agendamento.fimPrevisto, doExecutor, agendamento.getId());
  if (conflito) {
    throw new Error(`Conflito: o funcionário já tem um serviço de ${formatarDataHora(conflito.inicioPrevisto)} a ${formatarDataHora(conflito.fimPrevisto)}.`);
  }

  const mudouHorario =
    !!atual &&
    (atual.inicioPrevisto?.getTime() !== agendamento.inicioPrevisto.getTime() || atual.executorId !== agendamento.executorId);
  const acao = novo ? "criado" : mudouHorario ? "reagendado" : "alterado";
  const texto = novo
    ? "Agendamento criado."
    : mudouHorario
      ? `Reagendado para ${formatarDataHora(agendamento.inicioPrevisto)}.`
      : "Dados do agendamento alterados.";
  agendamento.historico = [...(atual?.historico ?? []), novoEvento(usuario, acao, texto)];

  const salvo = await repo.salvar(agendamento);

  try {
    await notificar(
      usuario,
      salvo,
      [salvo.executorId, atual?.executorId, salvo.criadoPorId],
      novo ? TIPOS_NOTIFICACAO.NOVO : TIPOS_NOTIFICACAO.ALTERACAO,
      novo ? "Novo agendamento" : "Agendamento alterado",
      `${salvo.cliente.nome} - ${formatarDataHora(salvo.inicioPrevisto)}`
    );
  } catch (error) {
    console.log("ERRO NOTIFICAR:", error?.code, error?.message);
  }
  return salvo;
}

export async function cancelarAgendamento(usuario, agendamentoId) {
  exigirPermissao(usuario, PERMISSOES.GERENCIAR_AGENDAMENTOS, usuario.empresaId);
  const repo = new AgendamentoRepository(usuario.empresaId);
  const ag = await repo.buscarId(agendamentoId);
  if (!ag || !podeEditar(ag)) throw new Error("Este agendamento não pode ser cancelado.");
  ag.status = STATUS_AGENDAMENTO.CANCELADO;
  ag.historico = [...ag.historico, novoEvento(usuario, "cancelado", "Agendamento cancelado.")];
  await repo.salvar(ag);
  try {
    await notificar(
      usuario, ag, [ag.executorId, ag.criadoPorId], TIPOS_NOTIFICACAO.CANCELAMENTO,
      "Agendamento cancelado", `${ag.cliente.nome} - ${formatarDataHora(ag.inicioPrevisto)}`
    );
  } catch (error) {
    console.log("ERRO NOTIFICAR:", error?.code, error?.message);
  }
}

export function observarAgendamentos(empresaId, aoMudar, aoErro) {
  const repo = new AgendamentoRepository(empresaId);
  return onSnapshot(
    repo.collectionRef,
    (snap) => aoMudar(snap.docs.map((d) => d.data()).sort((a, b) => (a.inicioPrevisto ?? 0) - (b.inicioPrevisto ?? 0))),
    aoErro
  );
}
