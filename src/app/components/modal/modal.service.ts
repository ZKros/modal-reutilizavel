import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import type { ModalRef } from './modal.types';

interface OpenEntry {
  modal: ModalRef;
  result: Subject<unknown>;
}

@Injectable({ providedIn: 'root' })
export class ModalService {
  private readonly document = inject(DOCUMENT);
  private readonly modals = new Map<string, ModalRef>();
  /** Pilha de modais abertos: o último é o que está por cima. */
  private readonly stack: OpenEntry[] = [];
  private readonly openIds = signal<readonly string[]>([]);

  /** Ids dos modais abertos, do mais antigo para o que está por cima. */
  readonly opened = this.openIds.asReadonly();

  register(modal: ModalRef): void {
    if (!modal.id) throw new Error('O modal precisa de um id');
    if (this.modals.has(modal.id)) throw new Error(`Já existe um modal com o id "${modal.id}"`);
    this.modals.set(modal.id, modal);
  }

  unregister(modal: ModalRef): void {
    const index = this.stack.findIndex((e) => e.modal === modal);
    if (index !== -1) this.finish(index, undefined);
    this.modals.delete(modal.id);
  }

  /**
   * Abre o modal e devolve um Observable que emite uma única vez, com o valor
   * passado em `close(valor)`, e então completa. Cada abertura tem o seu próprio
   * Observable, então não há assinaturas acumuladas entre aberturas.
   */
  open<R = unknown>(id: string): Observable<R | undefined> {
    const modal = this.modals.get(id);
    if (!modal) throw new Error(`Modal "${id}" não foi encontrado`);
    if (this.stack.some((e) => e.modal === modal)) throw new Error(`O modal "${id}" já está aberto`);

    const result = new Subject<unknown>();
    this.stack.push({ modal, result });
    this.sync();
    modal.show();
    return result.asObservable() as Observable<R | undefined>;
  }

  /** Fecha o modal indicado ou, sem id, o que está por cima, enviando `result` para quem abriu. */
  async close<R>(result?: R, id?: string): Promise<void> {
    const index = id ? this.stack.findIndex((e) => e.modal.id === id) : this.stack.length - 1;
    if (index === -1) return;
    const { modal } = this.stack[index];
    await modal.hide();
    this.finish(this.stack.findIndex((e) => e.modal === modal), result);
  }

  isOpen(id: string): boolean {
    return this.openIds().includes(id);
  }

  private finish(index: number, result: unknown) {
    if (index === -1) return;
    const [entry] = this.stack.splice(index, 1);
    this.sync();
    entry.result.next(result);
    entry.result.complete();
  }

  /** Mantém a lista de abertos e trava a rolagem da página enquanto houver modal aberto. */
  private sync() {
    this.openIds.set(this.stack.map((e) => e.modal.id));
    this.document.body.classList.toggle('modal-open', this.stack.length > 0);
  }
}
