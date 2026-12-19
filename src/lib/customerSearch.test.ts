// @ts-ignore bun test runner types are not installed
import { describe, it, expect } from 'bun:test';
import { searchCustomers, sortCustomersByName } from './customerSearch';

const customers = [
  { id: '1', first_name: 'Zoé', last_name: 'Martin', phone: '06 12 34 56 78' },
  { id: '2', first_name: 'Alain', last_name: 'Dupont', phone: '+33 7 00 11 22 33' },
  { id: '3', first_name: 'Élodie', last_name: 'bernard', phone: null },
  { id: '4', first_name: 'Alice', last_name: 'Martin', phone: '0499887766' },
];

describe('recherche de client', () => {
  it('classe par nom puis prénom, sans tenir compte des majuscules ni des accents', () => {
    expect(sortCustomersByName(customers).map((c) => c.id)).toEqual(['3', '2', '4', '1']);
  });

  it('trouve par nom, prénom ou les deux, dans n\'importe quel ordre', () => {
    expect(searchCustomers(customers, 'martin').map((c) => c.id)).toEqual(['4', '1']);
    expect(searchCustomers(customers, 'elodie').map((c) => c.id)).toEqual(['3']);
    expect(searchCustomers(customers, 'martin zoe').map((c) => c.id)).toEqual(['1']);
  });

  it('trouve par téléphone avec ou sans espaces et avec ou sans indicatif', () => {
    expect(searchCustomers(customers, '0612345678').map((c) => c.id)).toEqual(['1']);
    expect(searchCustomers(customers, '06 12 34').map((c) => c.id)).toEqual(['1']);
    expect(searchCustomers(customers, '0700112233').map((c) => c.id)).toEqual(['2']);
  });

  it('ne renvoie rien quand rien ne correspond', () => {
    expect(searchCustomers(customers, 'inconnu')).toEqual([]);
  });
});
