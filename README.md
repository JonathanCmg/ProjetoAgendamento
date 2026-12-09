<div align="center">

<img src="assets/icon.png" alt="Logo do WorkSync" width="96" />

# WorkSync

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![React Native](https://img.shields.io/badge/React_Native-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?style=flat-square&logo=expo&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white)
![Status](https://img.shields.io/badge/status-conclu%C3%ADdo-brightgreen?style=flat-square)

**Aplicativo mobile para agendamento, organização e acompanhamento da execução de serviços**

[⬇️ Baixar o APK](https://github.com/JonathanCmg/ProjetoAgendamento/releases/latest) · [📄 Requisitos](docs/Requisitos.pdf)

</div>

---

## 📖 Sobre o Projeto

O **WorkSync** facilita o gerenciamento de serviços feitos em campo. A plataforma permite organizar equipes, cadastrar serviços, criar agendamentos e acompanhar a execução pelos funcionários, com registro de horários, observações e fotografias.

Cada empresa tem o seu ambiente independente, com funcionários, serviços e agendamentos próprios. O sistema tem áreas separadas para **administração**, **agendamento** e **execução**, e usa a previsão do tempo, o mapa e a localização do aparelho para ajudar no planejamento e no deslocamento.

---

## 📱 Telas

<!-- Coloque as capturas de tela em docs/img/ com estes nomes -->
| Login | Empresa | Agendamentos |
|:---:|:---:|:---:|
| <img src="docs/img/login.png" width="220" /> | <img src="docs/img/empresa.png" width="220" /> | <img src="docs/img/agendamentos.png" width="220" /> |

| Novo agendamento | Serviços | Acompanhamento |
|:---:|:---:|:---:|
| <img src="docs/img/novo-agendamento.png" width="220" /> | <img src="docs/img/servicos.png" width="220" /> | <img src="docs/img/acompanhamento.png" width="220" /> |

| Dashboard | Mapa e rota |
|:---:|:---:|
| <img src="docs/img/dashboard.png" width="220" /> | <img src="docs/img/mapa.png" width="220" /> |

---

## 🎯 Funcionalidades

**Empresa e equipe**
- Cadastro de empresas, cada uma com ambiente independente.
- Login, recuperação de senha e controle de acesso por perfil.
- Cadastro, edição e desativação de funcionários.

**Serviços e agendamentos**
- Cadastro de serviços com duração estimada, prazo máximo e tarefas.
- Criação, edição, reagendamento e cancelamento de agendamentos.
- Agenda com identificação de conflitos de horário.
- Previsão do tempo para o local e a data do serviço.
- Dashboard e acompanhamento dos serviços, com identificação de atrasos.
- Notificações.

**Execução (perfil Executor)**
- Lista dos serviços do dia, dos próximos dias e histórico.
- Registro automático dos horários de início e de término e cálculo do tempo real.
- Observações, justificativa de atraso e fotografias da execução.
- Visualização do endereço no mapa, com rota a partir da localização do aparelho.

**Dados e privacidade (LGPD)**
- Política de Privacidade, backup em JSON, verificação de integridade dos registros e anonimização de dados de clientes.

---

## 👤 Perfis de acesso

| Perfil | O que faz |
|---|---|
| **Administrador** | Gerencia a equipe, os serviços, os agendamentos e os dados da empresa |
| **Agendador** | Cria, reagenda e acompanha os agendamentos |
| **Executor** | Executa os serviços pelo celular: iniciar, registrar fotos e observações e finalizar |

---

## 🛠 Tecnologias
 
| Tecnologia | Uso |
|---|---|
| JavaScript | Linguagem principal |
| React Native + Expo | Aplicativo mobile (Android) |
| React Native Paper | Componentes de interface |
| Redux Toolkit | Estado global (usuário e empresa logados) |
| Firebase Authentication | Login dos usuários |
| Cloud Firestore | Banco de dados |
| Supabase Storage | Armazenamento das fotografias da execução |
| Open-Meteo | Previsão do tempo (API gratuita, sem chave) |
| Leaflet + react-native-webview | Exibição do mapa (sem necessidade de chave de API) |
| ArcGIS (World Street Map) | Imagens do mapa |
| expo-location | GPS do aparelho e conversão de endereço em coordenadas |
| OSRM | Cálculo de rotas (serviço público e gratuito) |
| expo-image-picker + expo-image-manipulator | Câmera e compressão das fotos |
| EAS Build | Geração do APK |
| Git e GitHub | Versionamento e colaboração |

---

## 🏗 Estrutura do Projeto

```text
ProjetoAgendamento/
│
├── assets/                    # Ícones e imagens do aplicativo
├── docs/                      # Documentação (requisitos, cronograma) e capturas de tela
│
├── src/
│   ├── components/            # Componentes reutilizáveis
│   ├── converters/            # Conversão e tratamento de dados
│   ├── models/                # Modelos de dados e regras de negócio
│   ├── pages/                 # Telas da aplicação
│   ├── repositories/          # Acesso e persistência de dados
│   ├── services/              # Serviços e integrações externas
│   ├── slices/                # Gerenciamento de estado
│   ├── theme/                 # Tema e cores
│   └── utils/                 # Funções utilitárias
│
├── App.js                     # Componente principal
├── firebase-init.js           # Inicialização do Firebase
├── supabase-init.js           # Inicialização do Supabase
├── firebase-credentials.example.js   # Modelo das credenciais do Firebase
├── supabase-credentials.example.js   # Modelo das credenciais do Supabase
├── firestore.rules            # Regras de segurança do Firestore
├── store.js                   # Configuração da store
├── package.json               # Dependências e scripts
└── app.json                   # Configurações do Expo
```

---

## 📲 Instalar o aplicativo (Android)

1. Acesse a página de [**Releases**](https://github.com/JonathanCmg/ProjetoAgendamento/releases/latest) e baixe o arquivo `.apk`.
2. Abra o arquivo no celular Android.
3. Se o aparelho pedir, permita a instalação de aplicativos de **fontes desconhecidas**.

---

## ▶️ Como Executar (desenvolvimento)

### Pré-requisitos

- [Node.js](https://nodejs.org/) instalado.
- Aplicativo [Expo Go](https://expo.dev/go) no celular.
- Um projeto no [Firebase](https://firebase.google.com/) e um no [Supabase](https://supabase.com/).

### 1. Clonar o repositório

```bash
git clone https://github.com/JonathanCmg/ProjetoAgendamento.git
cd ProjetoAgendamento
```

### 2. Instalar as dependências

```bash
npm install
```

### 3. Configurar as credenciais

Os arquivos de credenciais **não ficam no repositório** (estão no `.gitignore`). Crie-os a partir dos modelos e preencha com os dados do seu projeto:

```bash
cp firebase-credentials.example.js firebase-credentials.js
cp supabase-credentials.example.js supabase-credentials.js
```

- **Firebase:** Console do Firebase → Configurações do projeto → Seus aplicativos.
- **Supabase:** painel do projeto → configurações de API (URL e chave pública *publishable*).

### 4. Configurar os serviços

**Firebase**
1. Em **Authentication**, ative o método **E-mail/senha**.
2. Crie o banco **Cloud Firestore**.
3. Em **Firestore → Regras**, cole o conteúdo do arquivo `firestore.rules` e publique.

**Supabase** (fotos da execução)
1. Em **Storage**, crie um bucket **público** chamado `fotos_execucao`.
2. No **SQL Editor**, execute:

```sql
create policy "upload de fotos da execucao"
on storage.objects for insert to anon
with check (bucket_id = 'fotos_execucao');
```

### 5. Iniciar o aplicativo

```bash
npx expo start
```

Escaneie o QR Code com o **Expo Go**. O celular e o computador devem estar na mesma rede (modo de conexão local).

---

## 📦 Como gerar o APK
 
O APK é gerado com o **EAS Build** (serviço do Expo) e publicado na aba *Releases* do GitHub.
 
1. Instale a ferramenta e entre na conta do Expo:
 
```bash
npm install -g eas-cli
eas login
```
 
2. Instale o plugin de propriedades de build e, no `app.json`, defina o identificador do aplicativo Android e desative a minificação do build de release (sem isso o APK pode fechar ao abrir, por causa do otimizador R8):
 
```bash
npx expo install expo-build-properties
```
 
```json
"android": { "package": "br.edu.ifpr.worksync" },
"plugins": [
  ["expo-build-properties", { "android": { "enableMinifyInReleaseBuilds": false, "enableShrinkResourcesInReleaseBuilds": false } }]
]
```
 
Mantenha os demais plugins que já existem na lista `plugins`.
 
3. Configure o projeto (cria o `eas.json`):
 
```bash
eas build:configure
```
 
4. No `eas.json`, deixe o perfil `preview` gerando APK:
 
```json
{
  "build": {
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" }
    }
  }
}
```
 
5. **Credenciais no build:** o EAS não envia arquivos listados no `.gitignore`. Crie um `.easignore` copiando o `.gitignore` e **removendo** as linhas `firebase-credentials.js` e `supabase-credentials.js`. Sem isso, o APK sai sem as chaves e não funciona.
 
6. Gere o APK:
 
```bash
eas build -p android --profile preview
```
 
7. Ao terminar (leva alguns minutos), baixe o `.apk` pelo link exibido ou pela página do build em [expo.dev](https://expo.dev).
 
8. No GitHub, abra **Releases → Draft a new release**, crie a tag `v1.0.0`, anexe o `.apk` e publique.
 
---

## 🧪 Roteiro para testar

1. Na tela de login, toque em **Cadastrar minha empresa** e crie a empresa e o administrador.
2. Em **Funcionários**, cadastre um funcionário com o perfil **Executor**.
3. Em **Serviços**, cadastre um serviço com duração e prazo.
4. Em **Agendamentos**, crie um agendamento para hoje, escolhendo o executor.
5. Saia e entre com o executor: em **Meus serviços**, abra o serviço, toque em **Iniciar**, tire uma foto, veja o mapa e a rota e toque em **Finalizar**.
6. Volte como administrador e confira o **Acompanhamento** e o **Histórico** do serviço.

---

## 🩹 Problemas comuns
 
| Problema | O que fazer |
|---|---|
| O app não conecta ao Firebase (`unavailable` / *client is offline*) | Algumas redes bloqueiam a conexão em tempo real do Firestore. Troque de rede ou use dados móveis. |
| `permission-denied` | Confira se as regras de `firestore.rules` foram publicadas no Firebase. |
| A foto não é enviada | Confira se o bucket `fotos_execucao` existe, se é público e se a política de envio foi criada. |
| O app fecha logo ao abrir (APK) | Confira se o plugin `expo-build-properties` com `enableMinifyInReleaseBuilds: false` está no `app.json` e gere o APK novamente. |
| O mapa não carrega | O mapa precisa de internet (carrega o Leaflet e as imagens). Confira a conexão e a permissão de localização. |
| "Não foi possível localizar este endereço" | Informe logradouro, número e cidade. No Android, a conversão de endereço em coordenadas exige a permissão de localização. |
| O app pede permissão e o botão não responde | Libere a câmera ou a localização nas configurações do aparelho. |
 
---

## 📚 Documentação

- [Especificação de Requisitos](docs/Requisitos.pdf)

---

## 👥 Equipe

Projeto desenvolvido para a disciplina de **Programação de Software e Aplicativos II (PSA II)** - Curso de Sistemas de Informação, **Instituto Federal do Paraná (IFPR) - Campus Palmas**.

| Integrantes |
|---|
| **Jonathan Camargo** |
| **Gabriel Santin** |
| **Igor Cezar** |
