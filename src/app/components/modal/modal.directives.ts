import { Directive, TemplateRef, contentChild, inject, input } from '@angular/core';
import type { IconPosition } from './modal.types';

/** Template do conteúdo do modal: `<ng-template appModalContent>`. */
@Directive({ selector: '[appModalContent]' })
export class ModalContentDirective {
  readonly templateRef = inject(TemplateRef);
}

/** Template opcional que substitui o cabeçalho padrão: `<ng-template appModalHeader>`. */
@Directive({ selector: '[appModalHeader]' })
export class ModalHeaderDirective {
  readonly templateRef = inject(TemplateRef);
}

/** Configuração do cabeçalho padrão e dos templates: `<modal title="..." subTitle="...">`. */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: 'modal',
})
export class ModalDirective {
  readonly title = input('');
  readonly subTitle = input('');
  /** Classe do ícone (ex.: `ri-home-fill`). A biblioteca de ícones é do projeto que usa o modal. */
  readonly icon = input('');
  readonly iconPosition = input<IconPosition>('right');

  readonly content = contentChild.required(ModalContentDirective);
  readonly customHeader = contentChild(ModalHeaderDirective);
}
