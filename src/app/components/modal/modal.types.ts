export type ModalSize = 'sm' | 'md' | 'lg';

export type IconPosition = 'left' | 'right';

/** Contrato mínimo que o serviço usa para controlar cada modal registrado. */
export interface ModalRef {
  readonly id: string;
  show(): void;
  hide(): Promise<void>;
}
