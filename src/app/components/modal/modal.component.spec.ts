import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MODAL, ModalService } from './index';

@Component({
  imports: [MODAL],
  template: `
    <app-modal id="teste" [closeOnBackdrop]="backdrop()">
      <modal title="Título" subTitle="Subtítulo" icon="ri-home-line">
        <ng-template appModalContent><p class="conteudo">Conteúdo</p></ng-template>
      </modal>
    </app-modal>
  `,
})
class Host {
  backdrop = signal(true);
}

describe('ModalComponent', () => {
  let fixture: ComponentFixture<Host>;
  let service: ModalService;
  let el: HTMLElement;

  const dialog = () => el.querySelector('dialog') as HTMLDialogElement;
  const settle = async () => {
    await new Promise((r) => setTimeout(r, 200)); // animação de saída
    fixture.detectChanges();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    service = TestBed.inject(ModalService);
    el = fixture.nativeElement;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('só cria o conteúdo quando abre', async () => {
    expect(el.querySelector('.conteudo')).toBeNull();
    service.open('teste').subscribe();
    fixture.detectChanges();
    expect(el.querySelector('.conteudo')?.textContent).toBe('Conteúdo');
    expect(dialog().hasAttribute('open')).toBe(true);
  });

  it('liga título e subtítulo ao dialog para leitores de tela', () => {
    service.open('teste').subscribe();
    fixture.detectChanges();
    const title = el.querySelector('#teste-title');
    expect(title?.textContent).toContain('Título');
    expect(dialog().getAttribute('aria-labelledby')).toBe('teste-title');
    expect(dialog().getAttribute('aria-describedby')).toBe('teste-subtitle');
  });

  it('fecha pelo botão e destrói o conteúdo', async () => {
    const result = vi.fn();
    service.open('teste').subscribe(result);
    fixture.detectChanges();
    (el.querySelector('.modal__close') as HTMLButtonElement).click();
    await settle();
    expect(result).toHaveBeenCalledWith(undefined);
    expect(el.querySelector('.conteudo')).toBeNull();
    expect(dialog().hasAttribute('open')).toBe(false);
  });

  it('fecha com Esc (evento cancel do dialog)', async () => {
    service.open('teste').subscribe();
    fixture.detectChanges();
    dialog().dispatchEvent(new Event('cancel', { cancelable: true }));
    await settle();
    expect(service.isOpen('teste')).toBe(false);
  });

  it('fecha ao clicar no fundo, a menos que closeOnBackdrop seja false', async () => {
    fixture.componentInstance.backdrop.set(false);
    fixture.detectChanges();
    service.open('teste').subscribe();
    fixture.detectChanges();
    dialog().click();
    await settle();
    expect(service.isOpen('teste')).toBe(true);

    fixture.componentInstance.backdrop.set(true);
    fixture.detectChanges();
    dialog().click();
    await settle();
    expect(service.isOpen('teste')).toBe(false);
  });

  it('clique dentro do conteúdo não fecha', async () => {
    service.open('teste').subscribe();
    fixture.detectChanges();
    (el.querySelector('.conteudo') as HTMLElement).click();
    await settle();
    expect(service.isOpen('teste')).toBe(true);
  });
});
