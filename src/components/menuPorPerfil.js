import PageInicio from "../pages/PageInicio";
import PageMeusServicos from "../pages/PageMeusServicos";
import PageFuncionarios from "../pages/PageFuncionarios";
import PageServicos from "../pages/PageServicos";
import PageAgendamentos from "../pages/PageAgendamentos";
import PageDashboard from "../pages/PageDashboard";
import PageEmpresa from "../pages/PageEmpresa";
import PageCalendario from "../pages/PageCalendario";
import PageAcompanhamento from "../pages/PageAcompanhamento";
import PageNotificacoes from "../pages/PageNotificacoes";
import protegida from "./TelaProtegida";
import { PERFIS } from "../models/perfis";
import { PERMISSOES } from "../models/permissoes";

const PageHistorico = (props) => <PageMeusServicos {...props} abaInicial="historico" />;

const INICIO = { name: "Inicio", title: "Início", component: PageInicio };
const DASHBOARD = { name: "Inicio", title: "Início", component: protegida(PageDashboard, PERMISSOES.VER_DASHBOARD) };
const FUNCIONARIOS = { name: "Funcionarios", title: "Funcionários", component: protegida(PageFuncionarios, PERMISSOES.GERENCIAR_FUNCIONARIOS) };
const SERVICOS = { name: "Servicos", title: "Serviços", component: protegida(PageServicos, PERMISSOES.VER_SERVICOS) };
const AGENDAMENTOS = { name: "Agendamentos", title: "Agendamentos", component: protegida(PageAgendamentos, PERMISSOES.GERENCIAR_AGENDAMENTOS) };
const CALENDARIO = { name: "Calendario", title: "Calendário", component: protegida(PageCalendario, PERMISSOES.VER_CALENDARIO) };
const ACOMPANHAMENTO = { name: "Acompanhamento", title: "Acompanhamento", component: protegida(PageAcompanhamento, PERMISSOES.VER_ACOMPANHAMENTO) };
const EMPRESA = { name: "Empresa", title: "Empresa", component: protegida(PageEmpresa, PERMISSOES.GERENCIAR_EMPRESA) };
const MEUS_SERVICOS = { name: "MeusServicos", title: "Meus serviços", component: protegida(PageMeusServicos, PERMISSOES.EXECUTAR_SERVICOS) };
const HISTORICO = { name: "Historico", title: "Histórico", component: PageHistorico };
const NOTIFICACOES = { name: "Notificacoes", title: "Notificações", component: PageNotificacoes };

export const MENU_POR_PERFIL = {
  [PERFIS.ADMINISTRADOR]: [DASHBOARD, FUNCIONARIOS, SERVICOS, AGENDAMENTOS, CALENDARIO, ACOMPANHAMENTO, EMPRESA, NOTIFICACOES, MEUS_SERVICOS],
  [PERFIS.AGENDADOR]: [DASHBOARD, CALENDARIO, AGENDAMENTOS, SERVICOS, ACOMPANHAMENTO, NOTIFICACOES],
  [PERFIS.EXECUTOR]: [INICIO, MEUS_SERVICOS, HISTORICO, NOTIFICACOES],
};

export const MENU_PADRAO = [INICIO];
