import { onSnapshot, query, where } from "firebase/firestore";
import Notificacao, { TIPOS_NOTIFICACAO } from "../models/Notificacao";
import { situacaoDoPrazo } from "../models/notificacaoRegras";
import NotificacaoRepository from "../repositories/NotificacaoRepository";
import { buscarServicosPorId, listarAgendamentosDoExecutor } from "./execucaoService";

export async function notificar(autor, agendamento, destinatarios, tipo, titulo, mensagem) {
  const ids = [...new Set(destinatarios)].filter((id) => id && id !== autor.id);
  const repo = new NotificacaoRepository(autor.empresaId);
  for (const destinatarioId of ids) {
    await repo.salvar(new Notificacao({ tipo, titulo, mensagem, destinatarioId, agendamentoId: agendamento.getId() }));
  }
}

export function observarNotificacoes(empresaId, usuarioId, aoMudar, aoErro) {
  const repo = new NotificacaoRepository(empresaId);
  const q = query(repo.collectionRef, where("destinatarioId", "==", usuarioId));
  return onSnapshot(
    q,
    (snap) => aoMudar(snap.docs.map((d) => d.data()).sort((a, b) => b.criadoEm - a.criadoEm)),
    aoErro
  );
}

export async function marcarComoLida(usuario, notificacao) {
  if (notificacao.lida || notificacao.destinatarioId !== usuario.id) return;
  notificacao.lida = true;
  await new NotificacaoRepository(usuario.empresaId).salvar(notificacao);
}

export async function marcarTodasComoLidas(usuario, lista) {
  for (const n of lista.filter((n) => !n.lida)) await marcarComoLida(usuario, n);
}

export async function verificarPrazos(usuario) {
  const [ags, servicos] = await Promise.all([
    listarAgendamentosDoExecutor(usuario.empresaId, usuario.id),
    buscarServicosPorId(usuario.empresaId),
  ]);
  const repo = new NotificacaoRepository(usuario.empresaId);
  for (const ag of ags) {
    const situacao = situacaoDoPrazo(ag, servicos[ag.servicoId]);
    if (!situacao) continue;
    const id = `prazo-${situacao}-${ag.getId()}`;
    if (await repo.buscarId(id)) continue;
    const nome = servicos[ag.servicoId]?.nome ?? "Serviço";
    await repo.salvar(
      new Notificacao({
        id,
        tipo: TIPOS_NOTIFICACAO.PRAZO,
        titulo: situacao === "vencido" ? "Prazo vencido" : "Prazo próximo",
        mensagem: situacao === "vencido" ? `O prazo do serviço "${nome}" já venceu.` : `O prazo do serviço "${nome}" vence em menos de 1 hora.`,
        destinatarioId: usuario.id,
        agendamentoId: ag.getId(),
      })
    );
  }
}
