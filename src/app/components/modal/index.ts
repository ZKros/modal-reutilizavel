import { ModalComponent } from './modal.component';
import { ModalContentDirective, ModalDirective, ModalHeaderDirective } from './modal.directives';

export { ModalComponent } from './modal.component';
export { ModalContentDirective, ModalDirective, ModalHeaderDirective } from './modal.directives';
export { ModalService } from './modal.service';
export type { IconPosition, ModalSize } from './modal.types';

/** Tudo o que um componente precisa importar para usar o modal: `imports: [MODAL]`. */
export const MODAL = [ModalComponent, ModalDirective, ModalHeaderDirective, ModalContentDirective] as const;
