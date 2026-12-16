# PessoaAuto Oficina

## Status

`planejado`

## Objetivo

Desenhar e validar o modulo `PessoaAuto Oficina` como uma experiencia separada para oficinas, integrada ao ecossistema atual sem depender que o cliente final tenha conta no app.

## Contexto

Hoje o produto e focado no dono do carro, com controle individual de veiculos, manutencoes e gastos. A oportunidade de `PessoaAuto Oficina` surge como expansao de ticket e canal operacional: a oficina consegue trabalhar no proprio fluxo e, quando existir vinculacao com o cliente final, alimentar automaticamente o historico do veiculo no `PessoaAuto Cliente`.

A ideia nao e transformar o produto em um ERP completo agora. O objetivo inicial e validar um recorte operacional enxuto, com jornadas separadas por perfil e dados compartilhados quando fizer sentido.

## Escopo

- [ ] definir a proposta do modulo `PessoaAuto Oficina` dentro do ecossistema `PessoaAuto`
- [ ] separar claramente os contextos `cliente` e `oficina` na experiencia do produto
- [ ] mapear o fluxo de redirecionamento por perfil apos login
- [ ] definir as entidades compartilhadas entre os dois lados
- [ ] permitir que a oficina opere mesmo sem o cliente final ter conta
- [ ] definir o MVP operacional inicial da oficina
- [ ] documentar como o historico do veiculo conversa entre oficina e cliente

## Fora De Escopo

- estoque completo
- financeiro completo
- comissao de funcionarios
- CRM avancado
- relatorios avancados multiunidade
- multiempresa complexo desde a primeira versao
- separar em dois backends diferentes neste primeiro momento

## Regras De Negocio

- o usuario deve acessar contextos diferentes conforme seu perfil: `cliente`, `oficina` ou ambos
- se o usuario tiver apenas perfil de oficina, deve ser redirecionado para a area da oficina
- se o usuario tiver apenas perfil de cliente, deve ser redirecionado para a area do cliente
- se o usuario tiver os dois perfis, deve poder escolher ou alternar o contexto
- a oficina deve conseguir cadastrar cliente, veiculo e servicos sem depender de cadastro previo do cliente final no app
- o veiculo pode existir no sistema antes de existir uma conta do dono final
- quando houver vinculacao futura entre dono do carro e veiculo, o historico operacional da oficina deve poder aparecer no lado do cliente
- a experiencia da oficina deve ser separada da experiencia do cliente para evitar sobrecarga de interface

## Mudancas Tecnicas Esperadas

- revisar modelagem atual de autenticacao, perfis e ownership
- definir possiveis entidades novas como `workshops`, `workshop_members`, `customers`, `service_orders` e `vehicle_owners`
- definir como representar relacionamento entre veiculo, dono final e oficina
- revisar rotas protegidas para suportar contextos distintos apos login
- desenhar estrategia de permissao para usuarios com um ou mais perfis
- avaliar impacto em RLS, dashboard, navegacao e onboarding

## MVP Sugerido

- cadastro de oficina e membros basicos
- cadastro de clientes da oficina
- cadastro de veiculos atendidos
- abertura de ordem de servico
- fechamento de ordem de servico
- registro de manutencao no historico do veiculo
- visualizacao simples de servicos em andamento e concluidos

## Checklist De Implementacao

- [ ] validar o posicionamento do modulo como extensao do ecossistema e nao como produto isolado no inicio
- [ ] mapear o fluxo de acesso por perfil
- [ ] desenhar entidades compartilhadas e ownership
- [ ] definir o fluxo de vinculacao futura entre veiculo da oficina e conta do cliente final
- [ ] desenhar as telas essenciais do contexto oficina
- [ ] revisar impacto na arquitetura atual de auth, rotas e banco
- [ ] quebrar o MVP em specs menores de execucao quando a direcao estiver madura

## Checklist De Validacao

- [ ] a oficina consegue operar do inicio ao fim sem depender de conta do cliente final
- [ ] o cliente final continua com experiencia simples e separada
- [ ] o fluxo de redirecionamento por perfil fica claro
- [ ] a modelagem permite historico compartilhado sem duplicidade conceitual
- [ ] o MVP evita escopo de ERP completo

## Dependencias

- modelagem atual de `profiles`, `vehicles` e `maintenances`
- estrategia de autenticacao e rotas protegidas
- definicao futura de permissao por perfil
- revisao de schema e RLS quando sair do desenho para implementacao

## Observacoes

Esta spec e de descoberta e direcionamento de produto. Quando o recorte estiver fechado, o ideal e desdobrar em specs menores, por exemplo:

- `implementar-perfis-e-redirecionamento`
- `implementar-base-de-oficinas`
- `implementar-ordem-de-servico`
- `implementar-vinculo-veiculo-cliente-oficina`
