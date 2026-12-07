# MacroTerminal — Landing Page + MongoDB

**Ambiente de Produção:** https://macro-terminal-lp-production.up.railway.app/

Landing page responsiva desenvolvida com **HTML5, CSS3, JavaScript Vanilla (ES Modules) e Bootstrap 5**, integrada a uma API **Node.js (ES Modules com `export function`) + Express + Driver oficial do MongoDB (`mongodb` / `MongoClient`, sem Mongoose)** organizada em camadas **Models, Services e Routes**:

1. **Avaliações de clientes** (`avaliacoes` no MongoDB): carregadas dinamicamente na seção *Confiança* (`GET /api/avaliacoes`), com opção de cadastrar novas avaliações via modal (`POST /api/avaliacoes`).
2. **Preços do plano** (`precos` no MongoDB): valor original (`oldPrice`) e promocional (`newPrice`) carregados dinamicamente na seção de planos (`GET /api/precos`) e atualizáveis via API (`PUT /api/precos`).
3. **Formulário de contato** (`contatos` no MongoDB): localizado na última seção antes do rodapé, validado com Bootstrap 5 e salvo diretamente na coleção `contatos` (`POST /api/contatos`).

---

## Estrutura do Projeto

```text
macro-terminal-lp/
├── src/
│   ├── config/
│   │   └── database.js            # Conexão com o MongoDB via MongoClient
│   ├── middlewares/
│   │   ├── avaliacaoIpLimit.js    # Limite de 1 avaliação por IP em POST /api/avaliacoes
│   │   └── basicAuth.js           # Authorization Basic em PUT /api/precos
│   ├── models/
│   │   ├── Avaliacao.js           # Estrutura do documento e acesso à coleção "avaliacoes"
│   │   ├── Contato.js             # Estrutura do documento e acesso à coleção "contatos"
│   │   └── Preco.js               # Estrutura do documento e acesso à coleção "precos"
│   ├── services/
│   │   ├── avaliacaoService.js    # Regras de negócio e validação de avaliações
│   │   ├── contatoService.js      # Regras de negócio e validação de contatos
│   │   └── precoService.js        # Regras de negócio e validação de preços
│   ├── routes/
│   │   ├── avaliacoes.js          # Camada HTTP (GET/POST /api/avaliacoes)
│   │   ├── contatos.js            # Camada HTTP (GET/POST /api/contatos)
│   │   └── precos.js              # Camada HTTP (GET/PUT /api/precos)
│   └── server.js                  # Servidor Express (API + arquivos estáticos de public/)
├── public/
│   ├── index.html                 # Landing page (HTML5 + Bootstrap 5)
│   ├── css/
│   │   └── style.css              # Estilos customizados baseados no layout
│   └── js/
│       ├── charts.js              # Gráficos institucionais em Canvas 2D (ES Module)
│       └── main.js                # Lógica Vanilla JS (ES Module, fetch API, validações, modais)
├── docs/
│   └── macro-terminal-lp.postman_collection.json  # Coleção Postman da API REST
├── seed.js                        # Script para popular avaliações iniciais no MongoDB
├── .env.example                   # Exemplo de variáveis de ambiente
├── package.json                   # Configurado com "type": "module", driver mongodb e src/server.js
└── README.md
```

---

## Como Executar

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar o MongoDB
Edite o arquivo `.env` na raiz do projeto com a string de conexão do seu MongoDB (local ou MongoDB Atlas):

```env
PORT=3000
MONGODB_DB_NAME=macro_terminal
MONGODB_URI=mongodb://127.0.0.1:27017/macro_terminal
ADMIN_USER=admin
ADMIN_PASSWORD=sua_senha_segura
```

### 3. (Opcional) Popular avaliações iniciais manualmente
> Ao iniciar o servidor conectado ao MongoDB, caso a coleção `avaliacoes` esteja vazia, 3 avaliações iniciais são inseridas automaticamente. Você também pode executar manualmente:

```bash
npm run seed
```

### 4. Iniciar o servidor
```bash
npm start
```

Para modo desenvolvimento com recarregamento automático (`node --watch src/server.js`):
```bash
npm run dev
```

Acesse em: **http://localhost:3000**

---

## Endpoints da API

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/avaliacoes` | Lista os comentários de avaliação salvos na coleção `avaliacoes` |
| `POST` | `/api/avaliacoes` | Salva uma nova avaliação na coleção `avaliacoes` *(limite de 1 por IP)* |
| `GET` | `/api/contatos` | Lista os contatos salvos na coleção `contatos` |
| `POST` | `/api/contatos` | Salva um novo envio do formulário na coleção `contatos` *(e-mail limitado a 254 chars antes do regex)* |
| `GET` | `/api/precos` | Retorna o preço original e promocional ativo da coleção `precos` |
| `PUT` | `/api/precos` | Atualiza os preços (`oldPrice`, `newPrice`) na coleção `precos` *(requer Authorization Basic)* |
| `GET` | `/api/health` | Verifica status do servidor e conexão com o MongoDB |
