import Servico from "../models/Servico";
import { exigirPermissao, PERMISSOES } from "../models/permissoes";
import ServicoRepository from "../repositories/ServicoRepository";

export async function listarServicos(empresaId) {
  const lista = await new ServicoRepository(empresaId).listarTodos();
  return lista.sort((a, b) => a.nome.localeCompare(b.nome));
}

export function validarServico(s) {
  if (!s.nome.trim()) return "Informe o nome do serviço.";
  if (!(s.duracaoEstimadaMin > 0)) return "Informe a duração estimada (em minutos).";
  if (s.prazoMaximoMin && s.prazoMaximoMin < s.duracaoEstimadaMin) return "O prazo máximo não pode ser menor que a duração.";
  return null;
}

export async function salvarServico(usuario, servico) {
  exigirPermissao(usuario, PERMISSOES.GERENCIAR_SERVICOS, usuario.empresaId);
  const erro = validarServico(servico);
  if (erro) throw new Error(erro);
  return new ServicoRepository(usuario.empresaId).salvar(servico);
}

export async function excluirServico(usuario, servicoId) {
  exigirPermissao(usuario, PERMISSOES.GERENCIAR_SERVICOS, usuario.empresaId);
  await new ServicoRepository(usuario.empresaId).deletar(servicoId);
}

export { Servico };
