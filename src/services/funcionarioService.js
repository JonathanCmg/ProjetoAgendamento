import { createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { authSecundario } from "../../firebase-init";
import Usuario from "../models/Usuario";
import { exigirPermissao, PERMISSOES } from "../models/permissoes";
import UsuarioRepository from "../repositories/UsuarioRepository";

const repo = new UsuarioRepository();

export async function listarFuncionarios(empresaId) {
  const lista = await repo.buscarPorEmpresa(empresaId);
  return lista.sort((a, b) => a.nome.localeCompare(b.nome));
}

export async function criarFuncionario(admin, dados) {
  exigirPermissao(admin, PERMISSOES.GERENCIAR_FUNCIONARIOS, admin.empresaId);
  if (!dados.nome.trim() || !dados.email.trim()) throw new Error("Informe nome e e-mail.");
  if (dados.senha.length < 6) throw new Error("A senha precisa ter pelo menos 6 caracteres.");
  if (!dados.perfil) throw new Error("Escolha o perfil.");

  const cred = await createUserWithEmailAndPassword(authSecundario, dados.email.trim(), dados.senha);
  try {
    const usuario = new Usuario({
      id: cred.user.uid,
      nome: dados.nome.trim(),
      email: dados.email.trim(),
      telefone: dados.telefone.trim(),
      empresaId: admin.empresaId,
      perfil: dados.perfil,
      ativo: true,
    });
    await repo.salvar(usuario);
    return usuario;
  } catch (error) {
    try { await cred.user.delete(); } catch (e) {}
    throw error;
  } finally {
    await signOut(authSecundario);
  }
}

export async function atualizarFuncionario(admin, funcionario) {
  exigirPermissao(admin, PERMISSOES.GERENCIAR_FUNCIONARIOS, admin.empresaId);
  if (funcionario.empresaId !== admin.empresaId) throw new Error("Acesso negado.");
  if (!funcionario.nome.trim()) throw new Error("Informe o nome.");
  if (funcionario.getId() === admin.id && !funcionario.ativo) throw new Error("Você não pode desativar a si mesmo.");
  await repo.salvar(funcionario);
}
