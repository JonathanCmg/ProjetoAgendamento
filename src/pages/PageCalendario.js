import { useEffect, useMemo, useState } from "react";
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { ActivityIndicator, Button, Card, IconButton, SegmentedButtons, Text } from "react-native-paper";
import { useSelector } from "react-redux";
import FormSelecao from "../components/FormSelecao";
import { STATUS_AGENDAMENTO } from "../models/Agendamento";
import { idsEmConflito } from "../models/agendamentoRegras";
import { observarAgendamentos } from "../services/agendamentoService";
import { listarFuncionarios } from "../services/funcionarioService";
import { listarServicos } from "../services/servicoService";
import { DIAS_SEMANA, diasDoMes, inicioDaSemana, inicioDoDia, mesmoDia, MESES, somarDias } from "../utils/calendario";
import { formatarData, formatarEndereco, formatarHora, ROTULOS_STATUS } from "../utils/formatarData";

const HORA_INICIO = 6;
const HORA_FIM = 22;
const ALTURA_HORA = 48;

export default function PageCalendario() {
  const usuario = useSelector((state) => state.usuarioLogado.usuarioLogado);
  const [modo, setModo] = useState("dia");
  const [ref, setRef] = useState(inicioDoDia(new Date()));
  const [ags, setAgs] = useState(null);
  const [servicos, setServicos] = useState({});
  const [funcionarios, setFuncionarios] = useState([]);
  const [filtroExecutor, setFiltroExecutor] = useState(null);
  const [filtroStatus, setFiltroStatus] = useState(null);
  const [filtroServico, setFiltroServico] = useState(null);
  const [listaServicos, setListaServicos] = useState([]);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    Promise.all([listarServicos(usuario.empresaId), listarFuncionarios(usuario.empresaId)])
      .then(([svs, funcs]) => {
        setServicos(Object.fromEntries(svs.map((s) => [s.getId(), s.nome])));
        setListaServicos(svs.map((s) => ({ id: s.getId(), nome: s.nome })));
        setFuncionarios(funcs);
      })
      .catch((error) => console.log("ERRO CALENDARIO:", error?.code, error?.message));
    return observarAgendamentos(usuario.empresaId, setAgs, (error) => {
      console.log("ERRO CALENDARIO:", error?.code, error?.message);
      setErro("Não foi possível carregar o calendário. Verifique a conexão.");
    });
  }, [usuario]);

  const nomes = useMemo(() => Object.fromEntries(funcionarios.map((f) => [f.getId(), f.nome])), [funcionarios]);
  const conflitos = useMemo(() => idsEmConflito(ags ?? []), [ags]);
  const filtrados = useMemo(
    () => (ags ?? []).filter((a) => (!filtroExecutor || a.executorId === filtroExecutor) && (!filtroServico || a.servicoId === filtroServico) && (!filtroStatus || a.status === filtroStatus)),
    [ags, filtroExecutor, filtroServico, filtroStatus]
  );
  const doDia = (dia) => filtrados.filter((a) => a.inicioPrevisto && mesmoDia(a.inicioPrevisto, dia));

  function mover(passo) {
    if (modo === "dia") setRef(somarDias(ref, passo));
    else if (modo === "semana") setRef(somarDias(ref, passo * 7));
    else setRef(new Date(ref.getFullYear(), ref.getMonth() + passo, 1));
  }

  function abrirDia(dia) {
    setRef(dia);
    setModo("dia");
  }

  function detalhes(a) {
    Alert.alert(
      servicos[a.servicoId] ?? "Serviço",
      [
        `${formatarData(a.inicioPrevisto)} ${formatarHora(a.inicioPrevisto)} - ${formatarHora(a.fimPrevisto)}`,
        `Responsável: ${nomes[a.executorId] ?? "-"}`,
        `Cliente: ${a.cliente.nome}`,
        formatarEndereco(a.endereco),
        `Status: ${ROTULOS_STATUS[a.status]}`,
        conflitos.has(a.getId()) ? "⚠ Conflito de horário com outro serviço do mesmo funcionário" : "",
      ].filter(Boolean).join("\n")
    );
  }

  const titulo =
    modo === "dia" ? `${DIAS_SEMANA[ref.getDay()]}, ${formatarData(ref)}`
    : modo === "semana" ? `${formatarData(inicioDaSemana(ref))} a ${formatarData(somarDias(inicioDaSemana(ref), 6))}`
    : `${MESES[ref.getMonth()]} ${ref.getFullYear()}`;

  function LinhaDoTempo() {
    const eventos = doDia(ref);

    const colunas = [];
    eventos.forEach((e) => {
      let c = 0;
      while (eventos.some((o, i) => colunas[i] === c && o !== e && o.inicioPrevisto < e.fimPrevisto && e.inicioPrevisto < o.fimPrevisto)) c++;
      colunas[eventos.indexOf(e)] = c;
    });
    const total = Math.max(1, ...colunas.map((c) => c + 1));
    const horas = Array.from({ length: HORA_FIM - HORA_INICIO }, (_, i) => HORA_INICIO + i);
    return (
      <View style={{ height: horas.length * ALTURA_HORA, marginTop: 8 }}>
        {horas.map((h, i) => (
          <View key={h} style={[styles.linhaHora, { top: i * ALTURA_HORA }]}>
            <Text style={styles.rotuloHora}>{String(h).padStart(2, "0")}:00</Text>
          </View>
        ))}
        {eventos.map((e, i) => {
          const minutos = e.inicioPrevisto.getHours() * 60 + e.inicioPrevisto.getMinutes() - HORA_INICIO * 60;
          const duracao = (e.fimPrevisto - e.inicioPrevisto) / 60000;
          const emConflito = conflitos.has(e.getId());
          return (
            <TouchableOpacity
              key={e.id}
              onPress={() => detalhes(e)}
              style={[
                styles.evento,
                emConflito && styles.eventoConflito,
                e.status === STATUS_AGENDAMENTO.CANCELADO && styles.eventoCancelado,
                {
                  top: Math.max(0, (minutos / 60) * ALTURA_HORA),
                  height: Math.max(26, (duracao / 60) * ALTURA_HORA),
                  left: `${14 + (colunas[i] * 86) / total}%`,
                  width: `${86 / total - 1}%`,
                },
              ]}
            >
              <Text variant="labelSmall" numberOfLines={2}>
                {emConflito ? "⚠ " : ""}{formatarHora(e.inicioPrevisto)} {servicos[e.servicoId] ?? "Serviço"}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }

  function Semana() {
    const inicio = inicioDaSemana(ref);
    return Array.from({ length: 7 }, (_, i) => somarDias(inicio, i)).map((dia) => {
      const eventos = doDia(dia);
      return (
        <Card key={dia.getTime()} style={styles.cardDia} onPress={() => abrirDia(dia)}>
          <Card.Title title={`${DIAS_SEMANA[dia.getDay()]}, ${formatarData(dia)}`} subtitle={`${eventos.length} serviço(s)`} />
          {eventos.length > 0 && (
            <Card.Content>
              {eventos.map((e) => (
                <Text key={e.id}>
                  {conflitos.has(e.getId()) ? "⚠ " : ""}{formatarHora(e.inicioPrevisto)} - {servicos[e.servicoId] ?? "Serviço"} ({nomes[e.executorId] ?? "-"})
                </Text>
              ))}
            </Card.Content>
          )}
        </Card>
      );
    });
  }

  function Mes() {
    return (
      <View>
        <View style={styles.grade}>
          {DIAS_SEMANA.map((d) => (
            <Text key={d} style={styles.celulaTitulo}>{d}</Text>
          ))}
          {diasDoMes(ref).map((dia) => {
            const eventos = doDia(dia);
            const temConflito = eventos.some((e) => conflitos.has(e.getId()));
            const foraDoMes = dia.getMonth() !== ref.getMonth();
            return (
              <TouchableOpacity key={dia.getTime()} style={[styles.celula, temConflito && styles.celulaConflito]} onPress={() => abrirDia(dia)}>
                <Text style={foraDoMes && styles.apagado}>{dia.getDate()}</Text>
                {eventos.length > 0 && <Text variant="labelSmall">{temConflito ? "⚠ " : ""}{eventos.length}</Text>}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  }

  if (erro) return <Text style={styles.centro}>{erro}</Text>;
  if (!ags) return <ActivityIndicator style={styles.centro} />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <SegmentedButtons
        value={modo}
        onValueChange={setModo}
        buttons={[{ value: "dia", label: "Dia" }, { value: "semana", label: "Semana" }, { value: "mes", label: "Mês" }]}
      />
      <View style={styles.navegacao}>
        <IconButton icon="chevron-left" onPress={() => mover(-1)} />
        <Button onPress={() => setRef(inicioDoDia(new Date()))}>{titulo}</Button>
        <IconButton icon="chevron-right" onPress={() => mover(1)} />
      </View>

      <FormSelecao
        label="Filtrar por funcionário"
        opcoes={funcionarios.map((f) => ({ id: f.getId(), nome: f.nome }))}
        valor={filtroExecutor}
        onChange={(id) => setFiltroExecutor(id === filtroExecutor ? null : id)}
      />
      <FormSelecao
        label="Filtrar por serviço"
        opcoes={listaServicos}
        valor={filtroServico}
        onChange={(id) => setFiltroServico(id === filtroServico ? null : id)}
      />
      <FormSelecao
        label="Filtrar por status"
        opcoes={Object.values(STATUS_AGENDAMENTO).map((s) => ({ id: s, nome: ROTULOS_STATUS[s] }))}
        valor={filtroStatus}
        onChange={(id) => setFiltroStatus(id === filtroStatus ? null : id)}
      />

      {modo === "dia" && <LinhaDoTempo />}
      {modo === "semana" && <Semana />}
      {modo === "mes" && <Mes />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 48 },
  navegacao: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginVertical: 4 },
  centro: { textAlign: "center", marginTop: 48 },
  linhaHora: { position: "absolute", left: 0, right: 0, height: ALTURA_HORA, borderTopWidth: StyleSheet.hairlineWidth, borderColor: "#999" },
  rotuloHora: { fontSize: 11, color: "#666" },
  evento: { position: "absolute", backgroundColor: "#BBDEFB", borderRadius: 6, padding: 4, overflow: "hidden" },
  eventoConflito: { backgroundColor: "#FFDAD6", borderWidth: 1, borderColor: "#B3261E" },
  eventoCancelado: { opacity: 0.5 },
  cardDia: { marginBottom: 8 },
  grade: { flexDirection: "row", flexWrap: "wrap" },
  celulaTitulo: { width: "14.28%", textAlign: "center", fontWeight: "bold", marginBottom: 4 },
  celula: { width: "14.28%", height: 56, alignItems: "center", paddingTop: 6, borderWidth: StyleSheet.hairlineWidth, borderColor: "#ccc" },
  celulaConflito: { backgroundColor: "#FFDAD6" },
  apagado: { color: "#aaa" },
});
