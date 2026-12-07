# Cronograma de Desenvolvimento

## 1. Configuração inicial
- [x] Criar repositório no GitHub.
- [x] Configurar ambiente de desenvolvimento.
- [x] Criar projeto React Native.
- [x] Add o Expo.
- [x] Configurar estrutura de diretórios.
- [x] Configurar navegação entre telas.
- [x] Definir arquitetura do sistema.
- [x] Configurar conexão com o servidor.

## 2. Banco de dados e backend
- [x] Criar banco de dados Firebase.
- [x] Implementar API de comunicação com o banco.
- [x] Implementar validação dos dados recebidos.

## 3. Autenticação e gerenciamento de usuários
- [x] Criar View de Login.
- [x] Criar View de Cadastro de Empresa.
- [x] Criar View de Recuperação de Senha.
- [x] Implementar autenticação de usuários.
- [x] Implementar criptografia/hash de senhas.
- [x] Implementar controle de sessão.
- [x] Implementar níveis de acesso (Administrador, Agendador e Executor).
- [x] Implementar middleware de autenticação.
- [x] Implementar controle de permissões.
- [x] Implementar isolamento de dados por empresa.
- [x] Criar CRUD de funcionários.
- [x] Implementar associação de funcionários às empresas.

## 4. Interface administrativa
- [x] Criar View Dashboard Administrativo.
- [x] Criar View de Gerenciamento de Funcionários.
- [x] Criar View de Cadastro de Funcionários.
- [x] Criar View de Edição de Funcionários.
- [x] Criar View de Gerenciamento de Empresas.
- [x] Criar componentes reutilizáveis de formulários.
- [x] Implementar navegação administrativa.
- [x] Implementar exibição de informações conforme permissões.

## 5. Gerenciamento de serviços
- [x] Criar View de Listagem de Serviços.
- [x] Criar View de Cadastro de Serviços.
- [x] Criar View de Edição de Serviços.
- [x] Implementar CRUD de serviços.
- [x] Implementar definição de duração estimada.
- [x] Implementar definição de prazo máximo de execução.
- [x] Implementar cadastro de informações adicionais.
- [x] Serviços são um catálogo da empresa; o executor é escolhido pelo agendador no agendamento (sem associação fixa).
- [x] Implementar cadastro de tarefas personalizadas.

## 6. Sistema de agendamentos
- [x] Criar View de Novo Agendamento.
- [x] Criar View de Edição de Agendamento.
- [x] Criar View de Listagem de Agendamentos.
- [x] Implementar seleção de serviço.
- [x] Implementar seleção de funcionário responsável.
- [x] Implementar seleção de data e horário.
- [x] Implementar cadastro de endereço.
- [x] Implementar campo de observações.
- [x] Desenvolver algoritmo de verificação de disponibilidade.
- [x] Implementar validação de conflitos de horários.
- [x] Implementar cálculo de duração dos agendamentos.
- [x] Implementar reagendamento e cancelamento.
- [x] Implementar atualização automática dos registros.

## 7. Calendário e visualização
- [x] Criar View de Calendário.
- [x] Implementar visualização diária.
- [x] Implementar visualização semanal.
- [x] Implementar visualização mensal.
- [x] Criar componente de linha do tempo diária.
- [x] Implementar exibição dos horários agendados.
- [x] Implementar identificação visual de conflitos.
- [x] Implementar filtros por funcionário.
- [x] Implementar filtros por serviço.
- [x] Implementar filtros por status.
- [x] Integrar calendário com os dados do backend.

## 8. Execução dos serviços
- [x] Criar View inicial do Executor.
- [x] Criar View de Serviços Agendados.
- [x] Criar View de Detalhes do Serviço.
- [x] Criar View de Execução.
- [x] Implementar botão de iniciar serviço.
- [x] Implementar registro automático do horário de início.
- [x] Implementar botão de finalizar serviço.
- [x] Implementar registro automático do horário de término.
- [x] Implementar cálculo do tempo real de execução.
- [x] Implementar formulário de observações.
- [x] Implementar registro de justificativas para atrasos.
- [x] Implementar validação de status da execução.
- [x] Implementar histórico de serviços realizados.

## 9. Integrações externas
- [x] Integrar API de mapas.
- [x] Implementar geocodificação de endereços.
- [x] Implementar visualização de mapas.
- [x] Implementar obtenção de localização GPS.
- [x] Implementar cálculo e visualização de rotas.
- [x] Integrar API de previsão do tempo.
- [x] Implementar consulta climática por localização e data.
- [x] Implementar tratamento de indisponibilidade das APIs externas.

## 10. Câmera e armazenamento de arquivos
- [x] Implementar solicitação de permissão para câmera.
- [x] Implementar captura de fotografias.
- [x] Criar componente de visualização de imagens.
- [x] Implementar envio de imagens para o servidor.
- [x] Implementar armazenamento de fotografias.
- [x] Associar fotografias aos registros de execução.
- [x] Implementar otimização e compressão de imagens.

## 11. Notificações e acompanhamento
- [x] Implementar sistema de notificações.
- [x] Implementar notificações de novos agendamentos.
- [x] Implementar notificações de alterações.
- [x] Implementar notificações de cancelamentos.
- [x] Implementar notificações de proximidade de prazos.
- [x] Implementar identificação de serviços atrasados.
- [x] Criar View de Notificações.
- [x] Criar View de Acompanhamento de Serviços.
- [x] Implementar atualização dos status dos serviços.
- [x] Implementar consulta do histórico completo de execução.

## 12. Segurança e validação
- [x] Implementar comunicação HTTPS.
- [x] Validar autenticação em todas as rotas protegidas.
- [x] Validar permissões de acesso.
- [ ] Verificar isolamento dos dados entre empresas.
- [x] Implementar tratamento global de erros.
- [x] Implementar mensagens de erro e conexão.
- [x] Implementar mecanismos de backup.
- [x] Verificar integridade dos registros.
- [x] Adequar tratamento de dados à LGPD.

## 13. Integração e testes
- [x] Integrar frontend e backend.
- [ ] Testar operações CRUD.
- [ ] Testar autenticação e autorização.
- [ ] Testar todos os níveis de acesso.
- [ ] Testar isolamento entre empresas.
- [ ] Testar criação e edição de agendamentos.
- [x] Testar algoritmo de disponibilidade.
- [x] Testar conflitos de horários.
- [x] Testar início e finalização de serviços.
- [x] Testar envio e armazenamento de fotografias.
- [ ] Testar APIs externas.
- [ ] Testar notificações.
- [ ] Realizar testes de responsividade.
- [ ] Corrigir bugs identificados.

## 14. Finalização
- [x] Revisar código-fonte.
- [x] Refatorar componentes e funções.
- [ ] Verificar todos os requisitos funcionais.
- [ ] Verificar todos os requisitos não funcionais.
- [ ] Realizar testes finais em Android.
- [x] Atualizar documentação técnica.
- [ ] Organizar versão final no GitHub.
- [ ] Preparar apresentação do projeto.
- [ ] Realizar entrega final.

---

# Documentação técnica

## Como rodar
1. `npm install`
2. Criar `firebase-credentials.js` (export `firebaseConfig`) e `supabase-credentials.js` (export `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_KEY`) na raiz.
3. `npx expo start`
4. Testes das regras de negócio: `npm test` (usa o `node:test`, sem dependências extras).

## Estrutura (`src/`)
- `models/`: classes do domínio e regras puras (`agendamentoRegras.js`, `execucaoRegras.js`, `permissoes.js`).
- `repositories/`: acesso ao Firestore (`BaseRepository` + um por entidade). Tudo da empresa fica em `empresas/{empresaId}/...`.
- `services/`: operações do app (login, funcionários, serviços, agendamentos, execução, fotos, mapa, clima).
- `pages/` e `components/`: telas e navegação (o menu muda conforme o perfil em `menuPorPerfil.js`).
- `utils/`: datas, calendário, HTTP (somente HTTPS) e tratamento de erros.

## Decisões
- **Perfis e permissões:** `permissoes.js` define o que cada perfil faz; as telas usam `TelaProtegida` e os services chamam `exigirPermissao` (que também confere a empresa).
- **Conflito de horário:** o mesmo funcionário não pode ter dois agendamentos sobrepostos (cancelados não contam).
- **Atualização automática:** Agendamentos, Dashboard e Calendário usam `onSnapshot` (`observarAgendamentos`).
- **Notificações:** ficam em `empresas/{id}/notificacoes`. São criadas ao agendar, alterar e cancelar (para o executor e quem criou) e, para o executor, quando o prazo está a menos de 1 hora ou venceu (`verificarPrazos`, ao entrar, a cada 5 min e ao abrir a tela). É notificação dentro do app, sem push.
- **Histórico:** cada agendamento guarda `historico` (criado, alterado, reagendado, cancelado, iniciado, finalizado, anonimizado), exibido em Acompanhamento > Detalhe.
- **Segurança e LGPD:** `firestore.rules` (publique no console do Firebase) isola os dados por empresa e limita cada perfil. O aceite da política é obrigatório no cadastro; em Empresa há backup (JSON), verificação de integridade e anonimização de clientes de serviços encerrados.
- **Clima:** Open-Meteo (gratuito, sem chave), consultado por coordenadas e data do serviço.
- **Serviços:** catálogo permanente da empresa (ex.: recapear cabo de fibra). Ninguém fica associado ao serviço: o agendador escolhe o executor ao agendar.
- **Funcionários:** o login é criado por um segundo app do Firebase para não deslogar o administrador.
