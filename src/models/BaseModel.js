export default class BaseModel {
  constructor(dados) {
    this.id = dados?.id ?? null;
    this.criadoEm = dados?.criadoEm ?? new Date();
    this.atualizadoEm = dados?.atualizadoEm ?? new Date();
  }

  static paraData(valor) {
    if (!valor) return null;
    return valor.toDate ? valor.toDate() : valor;
  }

  toFirestore() {
    return {
      criadoEm: this.criadoEm,
      atualizadoEm: this.atualizadoEm,
    };
  }

  fromFirestore(snapshot, options) {
    const dados = snapshot.data(options);
    this.id = snapshot.id;
    this.criadoEm = BaseModel.paraData(dados.criadoEm) ?? new Date();
    this.atualizadoEm = BaseModel.paraData(dados.atualizadoEm) ?? new Date();
    return this;
  }

  getId() {
    return this.id;
  }

  setId(id) {
    this.id = id;
  }

  getCriadoEm() {
    return this.criadoEm;
  }

  getAtualizadoEm() {
    return this.atualizadoEm;
  }

  setAtualizadoEm(data) {
    this.atualizadoEm = data;
  }
}
