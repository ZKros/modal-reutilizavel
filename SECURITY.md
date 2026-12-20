# Segurança

Encontrou uma vulnerabilidade? Não abra uma issue pública: use a aba **Security → Report a vulnerability** deste repositório.

## O que o projeto faz para se proteger

- **Sem HTML injetado:** o componente não usa `innerHTML` nem `bypassSecurityTrust*`. Título, subtítulo e conteúdo passam pelo escape automático dos templates do Angular, então texto vindo do usuário não vira código.
- **Content-Security-Policy na demo:** o build de produção gera uma CSP estrita com hash dos scripts (`security.autoCsp` do Angular), e o `index.html` restringe o resto (imagens, fontes, formulários, `base-uri`, `object-src`). Um script injetado na página é bloqueado pelo navegador.
- **Sem recursos de terceiros:** fontes e ícones são servidos pelo próprio site, sem CDN.
- **Links externos** com `rel="noopener"`.
- **CI com permissões mínimas:** o job de build só lê o repositório; a permissão de publicar fica só no job de deploy, que não roda código de dependências.
- **Dependências:** `npm audit` no CI, e o Dependabot abre PR automaticamente quando alguma dependência tem vulnerabilidade conhecida.

O GitHub Pages não permite cabeçalhos HTTP, então proteções que só existem como cabeçalho (como `frame-ancestors` contra clickjacking) não se aplicam à demo. Para quem usa o componente, isso não muda nada: a configuração de cabeçalhos é do site que o hospeda.
