<div align="center">

# 📅 WorkSync

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![React Native](https://img.shields.io/badge/React_Native-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?style=flat-square&logo=expo&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white)
![Status](https://img.shields.io/badge/status-em%20desenvolvimento-yellow?style=flat-square)

**Aplicativo mobile para agendamento, organização e acompanhamento da execução de serviços**

</div>

---

## 📖 Sobre o Projeto

O **WorkSync** é um aplicativo desenvolvido para facilitar o gerenciamento de serviços. A plataforma permite organizar equipes, cadastrar serviços, criar agendamentos e acompanhar sua execução pelos funcionários.

O sistema conta com áreas destinadas à administração, ao agendamento e aos profissionais responsáveis pela execução dos serviços. Também utiliza informações de previsão do tempo para auxiliar no planejamento.

---

## 🎯 Funcionalidades

- Cadastro e gerenciamento de empresas, usuários e funcionários.
- Login e controle de acesso por perfil.
- Cadastro e gerenciamento de serviços.
- Criação, edição, cancelamento e consulta de agendamentos.
- Visualização de agenda e identificação de conflitos de horários.
- Consulta à previsão do tempo no planejamento dos serviços.
- Visualização dos serviços destinados a cada executor.
- Registro de início, finalização, observações e duração dos serviços.
- Registro de fotos e consulta ao histórico de execução.
- Visualização de endereço, localização e rotas.

---

## 🛠 Tecnologias

| Tecnologia | Uso |
|---|---|
| JavaScript | Linguagem principal |
| React Native | Desenvolvimento da aplicação mobile |
| Expo / Expo Go | Execução e testes do aplicativo |
| Firebase | Serviços de backend e armazenamento de dados |
| Supabase | Serviços de banco de dados e integração |
| APIs externas | Recursos como previsão do tempo e localização |
| Bibliotecas do Expo | Recursos nativos do dispositivo, como câmera e imagens |
| Visual Studio Code | Ambiente de desenvolvimento |
| Git e GitHub | Versionamento e colaboração |

---

## 🏗 Estrutura do Projeto

```text
ProjetoAgendamento/
│
├── assets/                    # Imagens, ícones e recursos visuais
│
├── src/
│   ├── components/            # Componentes reutilizáveis
│   ├── converters/             # Conversão e tratamento de dados
│   ├── models/                 # Modelos de dados
│   ├── pages/                  # Telas da aplicação
│   ├── repositories/           # Acesso e persistência de dados
│   ├── services/               # Serviços e integrações externas
│   ├── slices/                 # Gerenciamento de estados
│   ├── theme/                  # Temas e estilos globais
│   └── utils/                  # Funções utilitárias
│
├── App.js                      # Componente principal
├── firebase-init.js            # Inicialização do Firebase
├── supabase-init.js             # Inicialização do Supabase
├── firebase-credentials.js      # Credenciais locais do Firebase
├── supabase-credentials.js     # Credenciais locais do Supabase
├── store.js                    # Configuração da store
├── package.json                # Dependências e scripts
└── app.json                    # Configurações do Expo
```

---

## ▶️ Como Executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) instalado.
- Aplicativo [Expo Go](https://expo.dev/go) instalado no celular.
- Projetos configurados no [Firebase](https://firebase.google.com/) e no [Supabase](https://supabase.com/).

### 1. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
cd ProjetoAgendamento
```

### 2. Instalar as dependências

```bash
npm install
```

### 3. Configurar as credenciais

Na **raiz do projeto**, crie os arquivos `firebase-credentials.js` e `supabase-credentials.js`, utilizando os mesmos nomes de exportação esperados pelos arquivos de inicialização.

**`firebase-credentials.js`**
```javascript
export const firebaseConfig = {
  apiKey: "SUA_FIREBASE_API_KEY",
  authDomain: "SEU_PROJETO.firebaseapp.com",
  projectId: "SEU_PROJECT_ID",
  storageBucket: "SEU_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "SEU_MESSAGING_SENDER_ID",
  appId: "SEU_APP_ID"
};
```

**`supabase-credentials.js`**
```javascript
export const EXPO_PUBLIC_SUPABASE_URL = "SUA_SUPABASE_URL";
export const EXPO_PUBLIC_SUPABASE_KEY = "SUA_SUPABASE_PUBLISHABLE_KEY";
```

Substitua os valores de exemplo pelas configurações dos projetos utilizados pela equipe:

- **Firebase:** Console do Firebase → Configurações do projeto → Seus aplicativos.
- **Supabase:** painel do projeto → configurações de API, utilizando a URL e a chave pública (*publishable*).


### 4. Iniciar o aplicativo

```bash
npx expo start
```

Após iniciar, escaneie o QR Code exibido no terminal ou no navegador usando o **Expo Go**. O celular e o computador devem estar conectados à mesma rede, quando utilizado o modo de conexão local.

---

## 👥 Equipe

Projeto desenvolvido para a disciplina de **Programação de Software e Aplicativos II (PSA II)** - Curso de Sistemas de Informação, **Instituto Federal do Paraná (IFPR) - Campus Palmas**.

| Integrantes: |
|---|
| **Jonathan Camargo** |
| **Gabriel Santin** |
| **Igor Cezar** |

---

</div>
