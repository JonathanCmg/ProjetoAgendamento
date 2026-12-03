// Iniciar / finalizar serviço e consultas do executor.
// ATENÇÃO: confira o import do `db` com o que o firebase-init.js exporta.
import { collection, doc, getDoc, getDocs, query, runTransaction, where } from "firebase/firestore";
import { db } from "../../firebase-init";
import Agendamento, { STATUS_AGENDAMENTO } from "../models/Agendamento";
import Servico from "../models/Servico";
import {
  calcularTempoRealMin,
  validarFinalizacao,
  validarInicio,
  ehResponsavel,
} from "../models/execucaoRegras";

const refAgendamento = (empresaId, id) => doc(db, "empresas", empresaId, "agendamentos", id);
const refServico = (empresaId, id) => doc(db, "empresas", empresaId, "servicos", id);

function falhar(erros) {
  throw new Error(erros.join(" "));
}

// RF27: serviços do executor, do mais próximo ao mais distante (ordena no app: não exige índice).
export async function listarAgendamentosDoExecutor(empresaId, executorId) {
  const q = query(
    collection(db, "empresas", empresaId, "agendamentos"),
    where("executorId", "==", executorId)
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => new Agendamento().fromFirestore(d))
    .sort((a, b) => (a.inicioPrevisto ?? 0) - (b.inicioPrevisto ?? 0));
}

// RF30, RF37, RN18: grava o horário de início automaticamente.
export async function iniciarServico(empresaId, agendamentoId, usuario) {
  if (usuario.empresaId !== empresaId) falhar(["Acesso negado."]); // RN03
  await runTransaction(db, async (t) => {
    const snap = await t.get(refAgendamento(empresaId, agendamentoId));
    if (!snap.exists()) falhar(["Agendamento não encontrado."]);
    const agendamento = new Agendamento().fromFirestore(snap);

    const { ok, erros } = validarInicio(agendamento, usuario);
    if (!ok) falhar(erros);

    t.update(snap.ref, {
      status: STATUS_AGENDAMENTO.EM_ANDAMENTO,
      execucao: {
        inicioReal: new Date(),
        fimReal: null,
        tempoRealMin: null,
        observacoes: "",
        justificativaAtraso: "",
        fotos: [],
      },
      atualizadoEm: new Date(),
    });
  });
}

// RF32, RF34: observações, justificativa e fotos durante ou depois da execução.
export async function registrarNaExecucao(empresaId, agendamentoId, usuario, dados) {
  if (usuario.empresaId !== empresaId) falhar(["Acesso negado."]);
  await runTransaction(db, async (t) => {
    const snap = await t.get(refAgendamento(empresaId, agendamentoId));
    if (!snap.exists()) falhar(["Agendamento não encontrado."]);
    const agendamento = new Agendamento().fromFirestore(snap);
    if (!ehResponsavel(usuario, agendamento) || !agendamento.execucao) {
      falhar(["Não é possível registrar informações neste serviço."]);
    }
    const mudancas = { atualizadoEm: new Date() };
    if (dados.observacoes !== undefined) mudancas["execucao.observacoes"] = dados.observacoes;
    if (dados.justificativaAtraso !== undefined) mudancas["execucao.justificativaAtraso"] = dados.justificativaAtraso;
    if (dados.fotos !== undefined) mudancas["execucao.fotos"] = dados.fotos; // [{ url, path }]
    t.update(snap.ref, mudancas);
  });
}

// RF31, RF38, RF39, RN17, RN19-21: finaliza, grava o fim e calcula o tempo real.
export async function finalizarServico(empresaId, agendamentoId, usuario, dados = {}) {
  if (usuario.empresaId !== empresaId) falhar(["Acesso negado."]);
  await runTransaction(db, async (t) => {
    const snap = await t.get(refAgendamento(empresaId, agendamentoId));
    if (!snap.exists()) falhar(["Agendamento não encontrado."]);
    const agendamento = new Agendamento().fromFirestore(snap);
    const servicoSnap = await t.get(refServico(empresaId, agendamento.servicoId));
    const servico = servicoSnap.exists() ? servicoSnap.data() : null;

    const { ok, erros } = validarFinalizacao(agendamento, usuario, servico, dados);
    if (!ok) falhar(erros);

    const fimReal = new Date();
    const inicioReal = agendamento.execucao.inicioReal;
    t.update(snap.ref, {
      status: STATUS_AGENDAMENTO.CONCLUIDO,
      "execucao.fimReal": fimReal,
      "execucao.tempoRealMin": calcularTempoRealMin(inicioReal, fimReal),
      ...(dados.observacoes !== undefined && { "execucao.observacoes": dados.observacoes }),
      ...(dados.justificativaAtraso !== undefined && { "execucao.justificativaAtraso": dados.justificativaAtraso }),
      ...(dados.fotos !== undefined && { "execucao.fotos": dados.fotos }),
      atualizadoEm: new Date(),
    });
  });
}

// Telas do executor: um agendamento, um serviço, ou todos os serviços da empresa (id -> Servico).
export async function buscarAgendamento(empresaId, agendamentoId) {
  const snap = await getDoc(refAgendamento(empresaId, agendamentoId));
  return snap.exists() ? new Agendamento().fromFirestore(snap) : null;
}

export async function buscarServico(empresaId, servicoId) {
  if (!servicoId) return null;
  const snap = await getDoc(refServico(empresaId, servicoId));
  return snap.exists() ? new Servico().fromFirestore(snap) : null;
}

export async function buscarServicosPorId(empresaId) {
  const snap = await getDocs(collection(db, "empresas", empresaId, "servicos"));
  const mapa = {};
  snap.docs.forEach((d) => {
    mapa[d.id] = new Servico().fromFirestore(d);
  });
  return mapa;
}

// RF34, RF40: anexa uma foto (já enviada ao Storage) ao registro de execução.
export const MAX_FOTOS = 10; // limita o espaço usado por serviço (RNF14)

export async function adicionarFotoNaExecucao(empresaId, agendamentoId, usuario, foto) {
  if (usuario.empresaId !== empresaId) falhar(["Acesso negado."]);
  await runTransaction(db, async (t) => {
    const snap = await t.get(refAgendamento(empresaId, agendamentoId));
    if (!snap.exists()) falhar(["Agendamento não encontrado."]);
    const agendamento = new Agendamento().fromFirestore(snap);
    if (
      !ehResponsavel(usuario, agendamento) ||
      !agendamento.execucao ||
      agendamento.status === STATUS_AGENDAMENTO.CANCELADO
    ) {
      falhar(["Não é possível anexar fotos neste serviço."]);
    }
    const fotos = agendamento.execucao.fotos ?? [];
    if (fotos.length >= MAX_FOTOS) falhar([`Limite de ${MAX_FOTOS} fotos por serviço.`]);
    t.update(snap.ref, { "execucao.fotos": [...fotos, foto], atualizadoEm: new Date() });
  });
}