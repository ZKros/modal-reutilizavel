import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MODAL, ModalService } from './components/modal';

@Component({
  selector: 'app-root',
  imports: [MODAL],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly modal = inject(ModalService);

  protected readonly name = signal('');
  protected readonly log = signal<string[]>([]);
  protected readonly items = Array.from({ length: 30 }, (_, i) => `Item de exemplo nº ${i + 1}`);

  /** Abre o modal e registra o valor devolvido ao fechar. */
  protected open(id: string) {
    this.modal.open<string | boolean>(id).subscribe((result) => {
      const text = result === undefined ? 'fechado sem resposta' : `devolveu ${JSON.stringify(result)}`;
      this.log.update((l) => [`"${id}" ${text}`, ...l].slice(0, 6));
    });
  }

  protected saveName() {
    void this.modal.close(this.name().trim() || 'sem nome');
    this.name.set('');
  }

  protected answer(value: boolean) {
    void this.modal.close(value);
  }

  protected closeTop() {
    void this.modal.close();
  }
}
