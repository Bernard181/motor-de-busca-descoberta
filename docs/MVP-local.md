# MVP local — Skyfall Discovery

## O que já funciona

- Interface responsiva de chat, com a identidade visual Skyfall, navegação e histórico local no navegador.
- Rotas locais `/api/health`, `/api/topics` e `/api/chat`.
- A cada envio, o servidor relê `AGENTS.md`, o fluxo, os critérios e todas as notas `.md` em `01_Topicos`, `02_Fontes`, `03_Pesquisas` e `04_Projetos`, sem cache. Seleciona as notas mais relevantes para o modelo e mostra os caminhos usados.
- A consulta ao Gemma 4 usa Google Search grounding; a resposta mostra as fontes e quais notas do vault entraram no contexto.
- Se a busca retornar menos de três fontes ou se a chave estiver ausente, a interface avisa. Sem chave, o modo demonstração não inventa resposta nem citações.
- O servidor escuta apenas em `127.0.0.1`, mantém a chave no backend e limita o tamanho e a frequência das solicitações.

## Modelo escolhido

O padrão é `gemma-4-26b-a4b-it`, hospedado pela Gemini API. O pedido define `thinkingLevel: minimal` para priorizar uma resposta final em texto e evitar que o limite de saída seja consumido pelo raciocínio. A documentação Gemma lista Gemma 4 26B A4B e 31B como variantes hospedadas; tamanhos menores precisam ser executados em infraestrutura própria. Nano é um caminho de execução no dispositivo, principalmente Android, e não substitui este backend web.

## Iniciar no Windows

1. Instale Node.js 20 ou superior.
2. Copie `.env.example` para `.env.local`.
3. Para conectar a IA, use **Conectar API** no app e cole a chave do Google AI Studio. Ela fica apenas na memória do backend durante esta execução. Como alternativa, abra `.env.local` no editor local e preencha `GEMINI_API_KEY`; esse arquivo está no `.gitignore`. Nunca coloque a chave em arquivos versionados ou no frontend.
4. No PowerShell, a partir da pasta do repositório, execute `node server.mjs`.
5. Abra `http://127.0.0.1:4173`.

Sem chave, o servidor inicia em modo demonstração. A chave inserida na tela se perde quando o servidor para; a opção `.env.local` mantém a chave localmente para as próximas execuções.

## API local

- `GET /api/health` informa estado sem revelar o segredo.
- `GET /api/topics` lista títulos e resumos lidos do vault.
- `POST /api/chat` recebe `{ "prompt": "...", "topic": "Todos", "history": [] }`.

## Escopo deste MVP

O servidor relê os arquivos nas pastas de conhecimento a cada pergunta e escolhe notas por correspondência textual simples. A busca Google é fornecida pela integração grounding do Gemini. Isso ainda não é um índice vetorial/RAG semântico e a aplicação não faz crawling arbitrário de cada link citado. Em uma resposta real, use as fontes exibidas para abrir e confirmar o conteúdo antes de reutilizar afirmações importantes.
