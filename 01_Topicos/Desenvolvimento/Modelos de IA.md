# Modelos de IA

- **Área:** Desenvolvimento
- **Atualizado em:** 2026-12-30
- **Estado:** ponto de partida, verificar disponibilidade antes de cada integração

## Gemma para o MVP web

O MVP usa `gemma-4-26b-a4b-it` pela Gemini API. A documentação Gemma lista os modelos Gemma 4 26B A4B e 31B como tamanhos hospedados pela Gemini API; os menores precisam ser executados em infraestrutura própria. O mesmo guia documenta Google Search grounding para retornar fontes da web junto da resposta.

## Nano e execução local

“Gemma Nano 4” pode misturar dois nomes diferentes. Gemini Nano é um caminho de inferência no dispositivo Android, exposto por APIs de ML Kit/AICore e dependente de suporte do aparelho. O MVP atual é uma aplicação web local e por isso usa o endpoint hospedado do Gemma 4. Se a prioridade futura for inferência offline, abrir uma trilha Android ou um servidor local para pesos Gemma menores.

## Fontes verificadas

| Organização | Página | O que sustenta | Acesso |
|---|---|---|---|
| Google DeepMind / Gemma Docs | [Run Gemma with the Gemini API](https://ai.google.dev/gemma/docs/core/gemma_on_gemini_api) | Modelos Gemma 4 hospedados e Google Search grounding | 2026-12-30 |
| Google AI for Developers | [Gemini API getting started](https://ai.google.dev/gemini-api/docs/get-started) | API key, chamadas e configuração do Gemini API | 2026-12-30 |
| Android Developers | [Gemini Nano](https://developer.android.com/ai/gemini-nano) | Execução on-device por AICore e ML Kit GenAI no Android | 2026-12-30 |

## Relacionadas

- [[Desenvolvimento]]
- [[../../04_Projetos/MVP Skyfall]]
