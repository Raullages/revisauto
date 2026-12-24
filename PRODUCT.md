# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Motoristas e proprietários de veículos que querem organizar os dados e o histórico dos próprios veículos, especialmente manutenção e abastecimento, em vez de depender de registros dispersos. O usuário principal é o proprietário/condutor cuidando de seus veículos pessoais.

## Product Purpose

PessoAuto ajuda a acompanhar veículos, manutenções e abastecimentos em um só lugar. O produto organiza histórico e dados de uso, mostra próximas manutenções e alertas, e resume informações no painel. Sucesso significa permitir que a pessoa mantenha registros úteis e consulte com facilidade o que foi feito, o que está próximo do vencimento e quanto gastou.

## Positioning

O acompanhamento pessoal conecta o cadastro de cada veículo ao histórico de suas manutenções e abastecimentos, com alertas e resumos relacionados a esses registros. O diferencial confirmado é esse acompanhamento integrado por veículo; não há uma alegação comparativa mais ampla confirmada.

## Operating Context

- Uso individual para um ou mais veículos próprios, em navegador/PWA e em uma versão mobile empacotada com Capacitor.
- Fluxo principal: criar conta ou entrar, cadastrar veículo, registrar manutenções e abastecimentos, e consultar painel, histórico e alertas.
- Registros podem incluir quilometragem, custos, datas e comprovantes de manutenção.
- O produto é direcionado ao contexto brasileiro: interface e documentação em português, moeda e planos documentados em reais, além de busca de postos próximos.

## Capabilities and Constraints

- Autenticação por e-mail e senha, com confirmação de conta e recuperação de senha.
- Cadastro, edição, consulta e remoção de veículos, manutenções e abastecimentos.
- Painel com totais, gastos e próximas/vencidas manutenções; histórico de manutenção com datas e quilometragem da próxima troca.
- Anexos de manutenção em PDF, JPG, PNG ou WEBP, com limite documentado de 5 MB por arquivo no plano gratuito.
- Registros de combustível com custo por litro calculado, total gasto e média de consumo quando há abastecimentos de tanque cheio suficientes.
- Busca de postos próximos, calculadora de combustível e relatórios são recursos Premium identificados no produto.
- Limites gratuitos confirmados como vigentes: 1 veículo, 25 manutenções e 25 abastecimentos. O plano Premium remove esses limites. Preços documentados: R$ 12,90 por mês ou R$ 99,90 por ano.
- Há divergência documental a reconciliar: `SPECS.md` também descreve 2 veículos e 50 manutenções/abastecimentos no plano gratuito; o usuário confirmou que os limites vigentes são os aplicados pelo código (1/25/25).
- A aplicação web é uma PWA e também pode ser carregada em uma shell Capacitor para iOS e Android. A shell mobile utiliza a aplicação publicada; não é uma implementação nativa independente.
- Dados de conta e registros são associados ao usuário; o acesso a dados deve permanecer isolado por proprietário.
- OCR/IA, integração FIPE, integração CRLV, ERP completo de oficinas, gestão de frotas e multiempresa estão fora do escopo confirmado do MVP.

## Brand Commitments

- O nome do produto é PessoAuto.
- Há logotipos e ícones existentes em `public/` e `assets/`; preservá-los como ativos de marca existentes.
- A interface e os materiais do projeto usam português brasileiro. Não há uma diretriz de voz mais específica confirmada.

## Evidence on Hand

- Produto implementado: `src/features/` e rotas em `src/app/`.
- Escopo funcional e produto: `SPECS.md`.
- Uso PWA/mobile e limites de empacotamento: `CAPACITOR.md` e `public/manifest.json`.
- Regras atuais de limites e recursos Premium: `src/features/billing/model/plans.ts` e `src/features/billing/services/billing.service.ts`.
- Marca: `public/logo.png`, `public/logo-light.png`, `public/logo-dark.png`, `public/icons/` e `assets/`.
- Não há depoimentos, estudos de caso, métricas públicas ou evidência de resultados de clientes confirmados no repositório; não inventar esses materiais.

## Product Principles

- Manter o histórico de cada veículo organizado e fácil de consultar.
- Tornar datas e quilometragens relevantes para a próxima manutenção visíveis a tempo.
- Reduzir o esforço de registrar e compreender despesas de manutenção e combustível.
- Preservar a privacidade dos dados de cada proprietário.
