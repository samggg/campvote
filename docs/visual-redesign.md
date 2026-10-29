# Identidade visual do CampVote

## Direção
Fundo escuro e laranja original preservados. O laranja destaca ações e escolhas; verde identifica confirmações reais. Fontes Syne e DM Sans continuam empacotadas localmente. Bordas mais discretas, contraste maior para textos auxiliares e menos sombras.

## Composição
- Administrativo: navegação lateral no desktop e superior no celular; cabeçalhos consistentes, indicadores sem cards repetidos, lista de votações com ações textuais, formulário de participantes em grade e busca por nome/campus.
- Participante: entrada por QR em destaque, categorias como lista de votações, progresso individual, busca de candidatos, seleção explícita e revisão antes da confirmação.
- Confirmação: dialog nativo com foco contido e retorno ao acionador; comprovante visual simples, sem confetes.

## Componentes
`Brand`, `AdminShell`, `PageHeading` e `ConfirmDialog` em `frontend/src/components`. Tokens, componentes e adaptações responsivas em `frontend/src/index.css`. Telas administrativas, login, categorias, voto e sucesso usam a nova direção.

## Acessibilidade
Foco visível, link para pular navegação, nomes acessíveis em ações de ícone, estados de seleção, mensagens de erro e suporte a movimento reduzido. Layouts adaptados por media queries; revisão visual manual de celular, tablet e desktop ainda necessária.

## Escopo
Sem alterações no backend, contratos HTTP ou regras de voto. Sem novas dependências ou recursos externos. Build e lint do frontend executados; nenhuma suíte de testes executada. A captura de tela local não gerou imagem.
