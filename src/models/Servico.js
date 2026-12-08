import BaseModel from "./BaseModel";

export default class Servico extends BaseModel {
  constructor(dados) {
    super(dados);
    this.nome = dados?.nome ?? "";
    this.descricao = dados?.descricao ?? "";
    this.duracaoEstimadaMin = dados?.duracaoEstimadaMin ?? 0;
    this.prazoMaximoMin = dados?.prazoMaximoMin ?? 0;
    this.informacoesAdicionais = dados?.informacoesAdicionais ?? "";
    this.tarefas = dados?.tarefas ?? [];
    this.exigeDescricao = dados?.exigeDescricao ?? false;
    this.exigeFotos = dados?.exigeFotos ?? false;
  }

  toFirestore() {
    return {
      ...super.toFirestore(),
      nome: this.nome,
      descricao: this.descricao,
      duracaoEstimadaMin: this.duracaoEstimadaMin,
      prazoMaximoMin: this.prazoMaximoMin,
      informacoesAdicionais: this.informacoesAdicionais,
      tarefas: this.tarefas,
      exigeDescricao: this.exigeDescricao,
      exigeFotos: this.exigeFotos,
    };
  }

  fromFirestore(snapshot, options) {
    super.fromFirestore(snapshot, options);
    const dados = snapshot.data(options);
    this.nome = dados.nome ?? "";
    this.descricao = dados.descricao ?? "";
    this.duracaoEstimadaMin = dados.duracaoEstimadaMin ?? 0;
    this.prazoMaximoMin = dados.prazoMaximoMin ?? 0;
    this.informacoesAdicionais = dados.informacoesAdicionais ?? "";
    this.tarefas = dados.tarefas ?? [];
    this.exigeDescricao = dados.exigeDescricao ?? false;
    this.exigeFotos = dados.exigeFotos ?? false;
    return this;
  }
}
