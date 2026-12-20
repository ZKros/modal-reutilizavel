import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  Injector,
  OnInit,
  afterNextRender,
  contentChild,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { ModalDirective } from './modal.directives';
import { ModalService } from './modal.service';
import type { ModalRef, ModalSize } from './modal.types';

const CLOSE_ANIMATION_MS = 180;

@Component({
  selector: 'app-modal',
  imports: [NgTemplateOutlet],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class ModalComponent implements OnInit, OnDestroy {
  private readonly modalService = inject(ModalService);
  private readonly injector = inject(Injector);

  /** Identificador único, usado em `ModalService.open(id)`. */
  readonly id = input.required<string>();
  readonly size = input<ModalSize>('md');
  /** Fecha ao clicar fora do modal. */
  readonly closeOnBackdrop = input(true);
  /** Fecha com a tecla Esc. */
  readonly closeOnEsc = input(true);

  protected readonly config = contentChild.required(ModalDirective);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly isOpen = signal(false);
  protected readonly closing = signal(false);

  ngOnInit() {
    this.modalService.register(this.asRef());
  }

  ngOnDestroy() {
    this.modalService.unregister(this.asRef());
  }

  show(): void {
    this.closing.set(false);
    this.isOpen.set(true);
    // Abre só depois que o conteúdo foi renderizado, para o navegador conseguir
    // colocar o foco no primeiro campo do modal (ou no elemento com `autofocus`).
    afterNextRender(
      () => {
        const el = this.dialog().nativeElement;
        // <dialog> nativo: camada superior, foco preso no modal e resto da página inerte.
        if (typeof el.showModal === 'function') el.showModal();
        else el.setAttribute('open', '');
      },
      { injector: this.injector },
    );
  }

  private hiding?: Promise<void>;

  hide(): Promise<void> {
    if (!this.isOpen()) return Promise.resolve();
    // Esc apertado várias vezes durante a animação reaproveita o mesmo fechamento.
    this.hiding ??= this.runHide().finally(() => (this.hiding = undefined));
    return this.hiding;
  }

  private async runHide(): Promise<void> {
    this.closing.set(true);
    const reduceMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    // Espera a animação de saída terminar antes de remover o modal da tela.
    await new Promise((resolve) => setTimeout(resolve, reduceMotion ? 0 : CLOSE_ANIMATION_MS));
    const el = this.dialog().nativeElement;
    if (typeof el.close === 'function') el.close();
    else el.removeAttribute('open');
    this.isOpen.set(false);
    this.closing.set(false);
  }

  protected close(): void {
    void this.modalService.close(undefined, this.id());
  }

  /** Esc dispara "cancel" no <dialog>; tratamos aqui para o fechamento passar pelo serviço. */
  protected onCancel(event: Event): void {
    event.preventDefault();
    if (this.closeOnEsc()) this.close();
  }

  /** O conteúdo ocupa todo o <dialog>, então um clique cujo alvo é o próprio <dialog> foi no fundo. */
  protected onDialogClick(event: MouseEvent): void {
    if (this.closeOnBackdrop() && event.target === this.dialog().nativeElement) this.close();
  }

  private ref?: ModalRef;
  /** Objeto estável registrado no serviço, com o `id` lido do input como string. */
  private asRef(): ModalRef {
    this.ref ??= {
      id: this.id(),
      show: () => this.show(),
      hide: () => this.hide(),
    };
    return this.ref;
  }
}
