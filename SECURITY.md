# Segurança

Encontrou uma vulnerabilidade? Não abra uma issue pública: use a aba **Security → Report a vulnerability** deste repositório.

## Checklist antes de publicar

Os itens seguem o [checklist comum aos meus projetos](https://github.com/ZKros/.github/blob/main/CHECKLIST-SEGURANCA.md). A cada push, o workflow `Segurança` confere se esta tabela responde a todos eles, procura segredos no histórico do git (gitleaks) e roda o `npm audit`.

Este projeto é um componente de front-end com uma página de demonstração estática: não tem servidor, banco, login nem dados de usuário. Por isso, boa parte do checklist não se aplica, e a tabela diz o motivo em cada caso.

| # | Item | Como está atendido |
| --- | --- | --- |
| 1 | Autenticação de verdade | Não se aplica: não há login. |
| 2 | Chaves de API escondidas | Não há chave de API, nem no código nem no build. |
| 3 | Banco protegido | Não se aplica: não há banco. |
| 4 | HTTPS obrigatório | A demo é servida pelo GitHub Pages, sempre em HTTPS. |
| 5 | Senhas com hash | Não se aplica: não há senhas. |
| 6 | Formulários validados no servidor | Não se aplica: não há servidor nem formulário que envie dados. |
| 7 | Proteção contra XSS | O componente não usa `innerHTML` nem `bypassSecurityTrust*`: título, subtítulo e conteúdo passam pelo escape automático do Angular. A demo tem CSP estrita com hash dos scripts (`security.autoCsp`). |
| 8 | Monitoramento de atividade suspeita | Não se aplica: não há servidor para receber eventos. |
| 9 | Rotas de admin travadas | Não se aplica: não há rotas nem área restrita. |
| 10 | Consultas parametrizadas | Não se aplica: não há banco. |
| 11 | Variáveis de ambiente conferidas | Não há variáveis de ambiente. |
| 12 | Rate limiting | Não se aplica: não há API. |
| 13 | CORS restrito | Não se aplica: a demo não faz requisições (`connect-src 'self'`). |
| 14 | Cabeçalhos de segurança | O GitHub Pages não permite cabeçalhos próprios, então a política vai como `<meta>`: CSP com `object-src 'none'`, `base-uri 'self'` e `form-action 'self'`. |
| 15 | Cookies de sessão protegidos | Não se aplica: não há cookies. |
| 16 | Proteção CSRF | Não se aplica: não há sessão nem formulário enviado. |
| 17 | Link de redefinição de senha que expira | Não se aplica. |
| 18 | Uploads com tipo e tamanho limitados | Não se aplica: não há upload. |
| 19 | Preços conferidos no servidor | Não se aplica: não há preços. |
| 20 | Debug desligado em produção | O build de produção é otimizado, sem source maps e sem o modo de desenvolvimento do Angular. |
| 21 | Dependências vulneráveis atualizadas | `npm audit` no CI. Dependabot com alertas e PRs automáticos de correção. |
| 22 | Pacotes sem uso removidos | Conferido: `@angular/forms` e `@angular/router`, que vinham do projeto inicial e não eram usados, foram removidos. |
| 23 | Busca por arquivos expostos | `.gitignore` cobre `dist/`, `node_modules` e o cache do Angular. Fontes e ícones são servidos pelo próprio site, sem CDN. |
| 24 | Histórico do git sem segredos vazados | Histórico varrido por chaves privadas, tokens e JWTs: nada encontrado. Secret scanning com push protection ativo no GitHub. |
| 25 | Chaves comprometidas revogadas | Nenhuma chave foi exposta. |
| 26 | Revisão de segurança | CodeQL em todo push, mais esta revisão manual. O CI usa permissões mínimas: só o job de deploy pode publicar, e ele não roda código de dependências. |
| 27 | Testes das proteções | Testes do componente com Vitest no CI. |

Links externos usam `rel="noopener"`. Proteções que só existem como cabeçalho HTTP (como `frame-ancestors`, contra clickjacking) não valem para a demo. Para quem usa o componente, isso não muda nada: os cabeçalhos são configurados pelo site que o hospeda.
