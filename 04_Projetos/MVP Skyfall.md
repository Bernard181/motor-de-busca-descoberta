# MVP Skyfall

- **Estado:** MVP local executável
- **Atualizado em:** 2026-12-30
- **Pasta:** `public/` e `server.mjs`

## Objetivo

Chat de pesquisa em português, conectado ao vault Obsidian. Cada envio relê as regras e as notas salvas; seleciona contexto relacionado e mostra quais arquivos foram usados. Com Gemini configurado, consulta Gemma 4 e Google Search grounding e exibe as fontes devolvidas. O modo demonstração avisa quando o modelo não está conectado.

## Decisões

- O modelo padrão é `gemma-4-26b-a4b-it` pela Gemini API, com `thinkingLevel: minimal` para reservar saída ao texto final. Consulte [[../01_Topicos/Desenvolvimento/Modelos de IA]] para a razão e as fontes.
- O servidor limita-se a `127.0.0.1` e lê a chave do processo ou do `.env.local` ignorado pelo Git. A opção **Conectar API** do frontend guarda a chave somente na memória do backend.
- Os diretórios `01_Topicos`, `02_Fontes`, `03_Pesquisas` e `04_Projetos` são percorridos novamente em cada consulta. O ranking atual usa correspondência de palavras.
- A aplicação não chama o modelo nem declara fonte verificada quando está sem chave.

## Próximos passos

- Trocar a busca textual por índice local semântico, preservando a leitura do vault e a proveniência dos arquivos.
- Avaliar uma execução local/offline depois de medir hardware e tamanho dos pesos.
- Comparar respostas e precisão das fontes em perguntas representativas antes de ampliar o escopo.
