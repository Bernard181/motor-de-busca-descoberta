# Skyfall — Discovery Engine

Este repositório é a base de conhecimento do projeto e também funciona como um vault do Obsidian. Abra esta pasta no Obsidian com **Open folder as vault**.

## MVP web

O frontend e o backend locais ficam em `public/` e `server.mjs`. Para iniciar, siga o guia [MVP local](docs/MVP-local.md). O app relê as notas do vault a cada investigação.

## Comece por aqui

- [[00_Inicio/Painel|Painel]] — navegação e fila de trabalho.
- [[00_Inicio/Fluxo de pesquisa|Fluxo de pesquisa]] — como a IA pesquisa, verifica e registra respostas.
- [[00_Inicio/Criterios de fontes|Critérios de fontes]] — como avaliar confiabilidade e conflitos.
- [[01_Topicos/Eletronica/Eletronica|Eletrônica]]
- [[01_Topicos/Desenvolvimento/Desenvolvimento|Desenvolvimento]]
- [[01_Topicos/Pesquisa/Pesquisa|Pesquisa]]
- [[99_Modelos/Topico|Modelo de tópico]] e [[99_Modelos/Pesquisa|Modelo de pesquisa]]

## Pastas

| Pasta | Uso |
|---|---|
| `00_Inicio` | Painel, regras e documentação do fluxo |
| `01_Topicos` | Uma nota de entrada para cada assunto, com subnotas por tema específico |
| `02_Fontes` | Catálogo de fontes e notas bibliográficas |
| `03_Pesquisas` | Consultas e respostas produzidas com evidências |
| `04_Projetos` | Ideias e projetos acompanhados |
| `99_Modelos` | Modelos de notas |

## Regras rápidas

1. Cada resposta factual deve se apoiar em pelo menos **três URLs verificadas**, relevantes para a pergunta.
2. Abra e confira as páginas no momento da pesquisa; registre data de acesso e o que cada uma sustenta. Um link listado aqui é uma sugestão inicial, não prova de verificação atual.
3. Prefira documentação oficial, artigos originais, órgãos públicos e universidades. Use Wikipedia para orientação e descoberta de referências; confirme as afirmações em fontes independentes e primárias.
4. Separe fatos das interpretações. Cite as fontes junto das afirmações e sinalize desacordo, lacunas ou evidência insuficiente.
5. Não invente referências. Se não for possível validar três fontes adequadas, explique a limitação e não apresente a conclusão como confirmada.

Consulte [[00_Inicio/Fluxo de pesquisa|o fluxo completo]] antes de gerar ou atualizar uma resposta.
