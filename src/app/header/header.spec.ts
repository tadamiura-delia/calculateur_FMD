import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import Keycloak from 'keycloak-js';
import {
  FakeKeycloak,
  FakeKeycloakUser,
  provideFakeKeycloak,
} from '../shared/testing/provide-fake-keycloak';
import { Header } from './header';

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

describe('Header', () => {
  it('should create', async () => {
    const { fixture } = await createHeader();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display the user menu items in the header tools', async () => {
    const { element } = await createHeader();
    const labels = Array.from(
      element.querySelectorAll<HTMLElement>('.fr-header__tools-links .fr-menu__list a'),
    ).map((link) => link.textContent?.trim());
    expect(labels).toContain('Configuration');
  });

  it('should display the application name as the service title', async () => {
    const { element } = await createHeader();
    const serviceTitle = element.querySelector<HTMLElement>('.fr-header__service-title');
    expect(serviceTitle?.textContent).toContain(
      'Calculateur de déclaration Forfait Mobilité Durable',
    );
  });

  it('should display the connected user name and the "Utilisateur" profile', async () => {
    const { element } = await createHeader(ALICE);
    const tools = element.querySelector<HTMLElement>('.fr-header__tools-links');
    expect(tools?.textContent).toContain('alice');
    expect(tools?.textContent).toContain('Utilisateur');
    expect(tools?.textContent).not.toContain('Administrateur');
  });

  it('should display the "Administrateur" profile for an admin', async () => {
    const { element } = await createHeader(BOB);
    const tools = element.querySelector<HTMLElement>('.fr-header__tools-links');
    expect(tools?.textContent).toContain('bob');
    expect(tools?.textContent).toContain('Administrateur');
  });

  it('should offer the administration link to an admin only', async () => {
    const menuLabels = (element: HTMLElement) =>
      Array.from(
        element.querySelectorAll<HTMLElement>('.fr-header__tools-links .fr-menu__list a'),
      ).map((link) => link.textContent?.trim());

    const { element: bobHeader } = await createHeader(BOB);
    expect(menuLabels(bobHeader)).toContain('Administration');

    TestBed.resetTestingModule();
    const { element: aliceHeader } = await createHeader(ALICE);
    expect(menuLabels(aliceHeader)).not.toContain('Administration');
  });

  it('should log out from Keycloak when the logout button is clicked', async () => {
    const { element } = await createHeader();
    const logoutButton = Array.from(
      element.querySelectorAll<HTMLButtonElement>('.fr-header__tools-links button'),
    ).find((button) => button.textContent?.includes('Se déconnecter'));
    expect(logoutButton).toBeDefined();

    logoutButton?.click();

    const keycloak = TestBed.inject(Keycloak) as unknown as FakeKeycloak;
    expect(keycloak.logoutCalls).toBe(1);
  });
});
