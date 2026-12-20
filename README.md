# Modal reutilizável para Angular

Componente de modal para Angular 22: **acessível**, com **animação de entrada e saída**, **retorno de dados ao fechar** e **modais empilhados**. Usa o elemento `<dialog>` nativo, signals e componentes standalone, sem dependências externas.

**[▶ Ver a demonstração](https://zkros.github.io/modal-reutilizavel/)**

![Modais empilhados](docs/modais-empilhados.png)

## Recursos

- **Acessibilidade:** foco preso dentro do modal, foco inicial no primeiro campo e devolvido ao botão que abriu, fecha com Esc, `aria-labelledby` e `aria-describedby` ligados ao título e ao subtítulo, e respeita `prefers-reduced-motion`.
- **Retorno de dados:** `open()` devolve um Observable que emite o valor passado em `close(valor)`, uma vez por abertura.
- **Modais empilhados:** um modal pode abrir outro; Esc e "fechar" agem só no que está por cima.
- **Conteúdo sob demanda:** o conteúdo é um `ng-template`, criado ao abrir e destruído ao fechar.
- **Cabeçalho padrão ou personalizado:** título, subtítulo e ícone, ou qualquer template.
- **Três tamanhos** (`sm`, `md`, `lg`), fechamento por clique fora configurável e trava da rolagem da página.
- **Personalizável** por variáveis CSS (`--modal-bg`, `--modal-title`, `--modal-radius`, `--modal-backdrop`...).

## Como usar

Copie a pasta `src/app/components/modal` para o seu projeto e importe `MODAL` no componente:

```ts
import { Component, inject } from '@angular/core';
import { MODAL, ModalService } from './components/modal';

@Component({
  selector: 'app-clientes',
  imports: [MODAL],
  templateUrl: './clientes.html',
})
export class Clientes {
  private readonly modal = inject(ModalService);

  excluir() {
    this.modal.open<boolean>('confirmar-exclusao').subscribe((confirmou) => {
      if (confirmou) {
        // excluir...
      }
    });
  }

  responder(valor: boolean) {
    this.modal.close(valor);
  }
}
```

```html
<app-modal id="confirmar-exclusao" size="sm" [closeOnBackdrop]="false">
  <modal title="Excluir cliente?" subTitle="Essa ação não pode ser desfeita" icon="ri-delete-bin-line" iconPosition="left">
    <ng-template appModalContent>
      <button (click)="responder(false)">Cancelar</button>
      <button (click)="responder(true)">Excluir</button>
    </ng-template>
  </modal>
</app-modal>
```

Para trocar o cabeçalho padrão, adicione `<ng-template appModalHeader>...</ng-template>` dentro de `<modal>`.

Coloque no CSS global a trava de rolagem (o estilo do componente é encapsulado e não alcança o `<body>`):

```scss
body.modal-open { overflow: hidden; }
```

### API

| `<app-modal>` | Padrão | Descrição |
| --- | --- | --- |
| `id` | obrigatório | Identificador usado em `open(id)` |
| `size` | `'md'` | `'sm'` (540px), `'md'` (720px) ou `'lg'` (960px) |
| `closeOnBackdrop` | `true` | Fecha ao clicar fora |
| `closeOnEsc` | `true` | Fecha com Esc |

| `<modal>` | Descrição |
| --- | --- |
| `title`, `subTitle` | Textos do cabeçalho padrão |
| `icon` | Classe do ícone (a demo usa [Remix Icon](https://remixicon.com)) |
| `iconPosition` | `'left'` ou `'right'` (padrão) |

| `ModalService` | Descrição |
| --- | --- |
| `open<R>(id)` | Abre e devolve `Observable<R \| undefined>` |
| `close(valor?, id?)` | Fecha o modal indicado ou o de cima, enviando o valor |
| `isOpen(id)` / `opened()` | Consulta os modais abertos (`opened` é um signal) |

## Segurança

O componente não usa `innerHTML` nem `bypassSecurityTrust*`: todo texto passa pelo escape do Angular. A demo roda com Content-Security-Policy estrita gerada no build, sem recursos de terceiros, e o CI verifica as dependências. Detalhes em [SECURITY.md](SECURITY.md).

## Rodando o projeto

```bash
npm install
npm start                    # http://localhost:4200
npx ng test --watch=false    # testes unitários (Vitest)
```

---

Desenvolvido por **Daniel Pereira**: [zkros.github.io](https://zkros.github.io) · [LinkedIn](https://www.linkedin.com/in/daniel-pereira-live)
