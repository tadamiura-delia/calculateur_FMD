import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import Keycloak from 'keycloak-js';
import {
  FakeKeycloak,
  FakeKeycloakUser,
  provideFakeKeycloak,
} from '../shared/testing/provide-fake-keycloak';
import { getInitiales, Header } from './header';

const ALICE: FakeKeycloakUser = { username: 'alice', roles: ['user'] };
const BOB: FakeKeycloakUser = { username: 'bob', roles: ['user', 'admin'] };

async function createHeader(user: FakeKeycloakUser = ALICE) {
  await TestBed.configureTestingModule({
    imports: [Header],
    providers: [provideRouter([]), provideFakeKeycloak(user)],
  }).compileComponents();

  const fixture = TestBed.createComponent(Header);
  await fixture.whenStable();
  return { fixture, element: fixture.nativeElement as HTMLElement };
}

const menuItems = (element: HTMLElement) =>
  Array.from(element.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]'));

const menuLabels = (element: HTMLElement) => menuItems(element).map((item) => item.textContent?.trim());

const trigger = (element: HTMLElement) =>
  element.querySelector<HTMLButtonElement>('button[aria-haspopup]')!;

describe('Header', () => {
  it('should create', async () => {
    const { fixture } = await createHeader();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display the application name next to the Delia logo, linking to the home page', async () => {
    const { element } = await createHeader();
    const homeLink = element.querySelector<HTMLAnchorElement>('header a[href="/"]')!;
    expect(homeLink.textContent).toContain('Calculateur de déclaration Forfait Mobilité Durable');
    expect(homeLink.querySelector('img')?.getAttribute('alt')).toBe('Delia Technologies');
  });

  it('should display the connected user name, initials and "Utilisateur" profile on the menu trigger', async () => {
    const { element } = await createHeader(ALICE);
    const text = trigger(element).textContent;
    expect(text).toContain('A');
    expect(text).toContain('alice');
    expect(text).toContain('Utilisateur');
    expect(text).not.toContain('Administrateur');
  });

  it('should display the "Administrateur" profile for an admin', async () => {
    const { element } = await createHeader(BOB);
    expect(trigger(element).textContent).toContain('bob');
    expect(trigger(element).textContent).toContain('Administrateur');
  });

  it('should keep the menu closed until the trigger is clicked', async () => {
    const { fixture, element } = await createHeader();
    const menu = element.querySelector<HTMLElement>('[role="menu"]')!;
    expect(trigger(element).getAttribute('aria-expanded')).toBe('false');
    expect(menu.getAttribute('data-visible')).toBe('false');

    trigger(element).click();
    await fixture.whenStable();

    expect(trigger(element).getAttribute('aria-expanded')).toBe('true');
    expect(menu.getAttribute('data-visible')).toBe('true');
  });

  it('should list the configuration and logout entries', async () => {
    const { element } = await createHeader();
    expect(menuLabels(element)).toEqual(['Configuration', 'Se déconnecter']);
  });

  it('should offer the administration entry to an admin only', async () => {
    const { element: bobHeader } = await createHeader(BOB);
    expect(menuLabels(bobHeader)).toEqual(['Configuration', 'Administration', 'Se déconnecter']);

    TestBed.resetTestingModule();
    const { element: aliceHeader } = await createHeader(ALICE);
    expect(menuLabels(aliceHeader)).not.toContain('Administration');
  });

  it('should navigate to the configuration page when its entry is selected', async () => {
    const { fixture, element } = await createHeader();
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    trigger(element).click();
    await fixture.whenStable();
    menuItems(element).find((item) => item.textContent?.includes('Configuration'))!.click();

    expect(navigate).toHaveBeenCalledWith('/configuration');
    await fixture.whenStable();
    expect(trigger(element).getAttribute('aria-expanded')).toBe('false');
  });

  it('should log out from Keycloak when the logout entry is selected', async () => {
    const { fixture, element } = await createHeader();

    trigger(element).click();
    await fixture.whenStable();
    menuItems(element).find((item) => item.textContent?.includes('Se déconnecter'))!.click();

    const keycloak = TestBed.inject(Keycloak) as unknown as FakeKeycloak;
    expect(keycloak.logoutCalls).toBe(1);
  });
});

describe('getInitiales', () => {
  it('should keep the first letter of at most two words', () => {
    expect(getInitiales('alice')).toBe('A');
    expect(getInitiales('jean.dupont')).toBe('JD');
    expect(getInitiales('Marie Claire Martin')).toBe('MC');
    expect(getInitiales('')).toBe('');
  });
});
