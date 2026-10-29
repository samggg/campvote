# Back-end e autenticação

NestJS, PostgreSQL e Prisma, com login administrativo por e-mail/senha e login participante por QR. Sessões JWT revogáveis, refresh rotativo, permissões no servidor e limites de tentativas permanecem ativos.

Auditoria, MFA (TOTP e PIN adicional ao QR) e dispositivos autorizados foram removidos da interface, API e schema. A migration `202610280001_simplify_auth` atualiza bancos existentes sem apagar participantes ou votos. A migration inicial foi preservada como histórico de instalação.

Um voto por participante em cada categoria, sem voto em si mesmo e somente com votação aberta. Navegadores podem ser compartilhados entre participantes. Resultados e exportações continuam agregados. O banco mantém a relação eleitor/candidato; sigilo na API não significa anonimato perante administradores do banco.

Consulte [execução e contratos](../backend/README.md). Validação: `npm run build`, `npm run lint`, `npm test` e testes HTTP com PostgreSQL descartável `campvote_test`. A suíte verifica QR, senha, permissões, revogação, refresh, concorrência e regras de voto.
