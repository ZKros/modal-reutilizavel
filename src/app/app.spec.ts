import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('abre o formulário e mostra o valor devolvido no histórico', async () => {
    const fixture = TestBed.createComponent(App);
    const el: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    await fixture.whenStable();

    (Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Abrir formulário')) as HTMLButtonElement).click();
    fixture.detectChanges();
    const input = el.querySelector('#form-title')!.closest('dialog')!.querySelector('input') as HTMLInputElement;
    input.value = 'Maria';
    input.dispatchEvent(new Event('input'));
    (input.form!.querySelector('button[type=submit]') as HTMLButtonElement).click();

    await new Promise((r) => setTimeout(r, 200));
    fixture.detectChanges();
    expect(el.querySelector('.log li')?.textContent).toContain('"form" devolveu "Maria"');
  });
});
