# Segunda Limpeza Dos Docs Legados

## Status

`planejado`

## Objetivo

Fazer uma segunda rodada de limpeza nos arquivos `.md` antigos para reduzir ambiguidades restantes e deixar mais explicito quais documentos sao referencia, historico ou operacao.

## Contexto

A primeira limpeza ja moveu o backlog executavel para `specs/` e reduziu duplicidade. Ainda assim, alguns docs legados podem conter afirmacoes tecnicas ou estados historicos parcialmente desatualizados.

## Escopo

- [ ] revisar docs antigos em busca de afirmacoes tecnicas desatualizadas
- [ ] marcar explicitamente o papel de cada doc: referencia, historico ou operacional
- [ ] avaliar se alguns arquivos devem ser renomeados para refletir melhor esse papel
- [ ] reduzir trechos que ainda possam competir com `specs/` como backlog vivo

## Fora De Escopo

- reescrever toda a documentacao do projeto de uma vez
- apagar contexto historico util sem necessidade
- mover novamente o backlog de `specs/` para docs longos

## Regras De Negocio

- `specs/` continua como backlog executavel principal
- docs legados devem permanecer uteis como contexto e referencia
- quando houver duvida entre contexto historico e backlog acionavel, backlog acionavel deve ficar em `specs/`

## Mudancas Tecnicas Esperadas

- revisar `SPECS.md`, `MONETIZATION_MODEL.md`, `RELEASE.md`, `CAPACITOR.md` e outros docs amplos
- possivel inclusao de avisos curtos no topo indicando o papel do documento
- possivel ajuste de nomes de arquivos para comunicar melhor a funcao deles

## Checklist De Implementacao

- [ ] mapear docs com maior chance de desatualizacao
- [ ] revisar afirmacoes tecnicas sensiveis
- [ ] adicionar rotulo de papel do documento quando fizer sentido
- [ ] avaliar renomeacoes uteis
- [ ] validar que `specs/` segue como fonte central de execucao

## Checklist De Validacao

- [ ] nenhum doc legado compete com `specs/` como backlog principal
- [ ] novos colaboradores conseguem entender rapidamente o papel de cada doc
- [ ] afirmacoes tecnicas antigas mais arriscadas foram revisadas

## Dependencias

- estrutura atual de `specs/`
- leitura dos docs legados restantes

## Observacoes

Sugestao registrada ao encerrar a iteracao para ser retomada na proxima rodada.
