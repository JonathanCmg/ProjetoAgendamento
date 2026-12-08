import BaseModel from "./BaseModel";

export default class Usuario extends BaseModel {
  constructor(dados) {
    super(dados);
    this.nome = dados?.nome ?? "";
    this.email = dados?.email ?? "";
    this.telefone = dados?.telefone ?? "";
    this.empresaId = dados?.empresaId ?? null;
    this.perfil = dados?.perfil ?? null;
    this.ativo = dados?.ativo ?? true;
    this.servicosIds = dados?.servicosIds ?? [];
    this.aceiteLgpdEm = dados?.aceiteLgpdEm ?? null;
  }

  toFirestore() {
    return {
      ...super.toFirestore(),
      nome: this.nome,
      email: this.email,
      telefone: this.telefone,
      empresaId: this.empresaId,
      perfil: this.perfil,
      ativo: this.ativo,
      servicosIds: this.servicosIds,
      aceiteLgpdEm: this.aceiteLgpdEm,
    };
  }

  fromFirestore(snapshot, options) {
    super.fromFirestore(snapshot, options);
    const dados = snapshot.data(options);
    this.nome = dados.nome ?? "";
    this.email = dados.email ?? "";
    this.telefone = dados.telefone ?? "";
    this.empresaId = dados.empresaId ?? null;
    this.perfil = dados.perfil ?? null;
    this.ativo = dados.ativo ?? true;
    this.servicosIds = dados.servicosIds ?? [];
    this.aceiteLgpdEm = BaseModel.paraData(dados.aceiteLgpdEm);
    return this;
  }

  toPlain() {
    return {
      id: this.id,
      nome: this.nome,
      email: this.email,
      telefone: this.telefone,
      empresaId: this.empresaId,
      perfil: this.perfil,
      ativo: this.ativo,
      servicosIds: this.servicosIds,
    };
  }
}
