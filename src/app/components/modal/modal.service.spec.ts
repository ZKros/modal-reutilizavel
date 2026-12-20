import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/core';
import { ModalService } from './modal.service';
import type { ModalRef } from './modal.types';

function fakeModal(id: string) {
  const calls: string[] = [];
  const modal: ModalRef = {
    id,
    show: () => void calls.push('show'),
    hide: async () => void calls.push('hide'),
  };
  return { modal, calls };
}

describe('ModalService', () => {
  let service: ModalService;
  let body: HTMLElement;

  beforeEach(() => {
    service = TestBed.inject(ModalService);
    body = TestBed.inject(DOCUMENT).body;
  });

  it('entrega o valor de close() para quem abriu e completa', async () => {
    const { modal, calls } = fakeModal('a');
    service.register(modal);
    const values: unknown[] = [];
    let completed = false;
    service.open<string>('a').subscribe({ next: (v) => values.push(v), complete: () => (completed = true) });

    expect(calls).toEqual(['show']);
    expect(service.isOpen('a')).toBe(true);

    await service.close('ok');
    expect(calls).toEqual(['show', 'hide']);
    expect(values).toEqual(['ok']);
    expect(completed).toBe(true);
    expect(service.isOpen('a')).toBe(false);
  });

  it('cada abertura tem o próprio Observable, sem assinaturas acumuladas', async () => {
    const { modal } = fakeModal('a');
    service.register(modal);
    let count = 0;
    for (let i = 0; i < 3; i++) {
      service.open('a').subscribe(() => count++);
      await service.close();
    }
    expect(count).toBe(3);
  });

  it('fecha só o modal de cima quando há modais empilhados', async () => {
    const a = fakeModal('a');
    const b = fakeModal('b');
    service.register(a.modal);
    service.register(b.modal);
    service.open('a').subscribe();
    service.open('b').subscribe();
    expect(service.opened()).toEqual(['a', 'b']);

    await service.close();
    expect(service.opened()).toEqual(['a']);
    expect(a.calls).toEqual(['show']);
  });

  it('trava a rolagem do body enquanto houver modal aberto', async () => {
    const a = fakeModal('a');
    const b = fakeModal('b');
    service.register(a.modal);
    service.register(b.modal);
    service.open('a').subscribe();
    service.open('b').subscribe();
    await service.close(undefined, 'a');
    expect(body.classList.contains('modal-open')).toBe(true);
    await service.close();
    expect(body.classList.contains('modal-open')).toBe(false);
  });

  it('remover um modal fecha a entrada aberta dele', () => {
    const { modal } = fakeModal('a');
    service.register(modal);
    let completed = false;
    service.open('a').subscribe({ complete: () => (completed = true) });
    service.unregister(modal);
    expect(completed).toBe(true);
    expect(() => service.open('a')).toThrow(/não foi encontrado/);
  });

  it('recusa id repetido e abrir o mesmo modal duas vezes', () => {
    const { modal } = fakeModal('a');
    service.register(modal);
    expect(() => service.register(fakeModal('a').modal)).toThrow(/Já existe/);
    service.open('a').subscribe();
    expect(() => service.open('a')).toThrow(/já está aberto/);
  });
});
