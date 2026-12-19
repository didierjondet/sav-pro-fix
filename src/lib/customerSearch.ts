/**
 * Recherche d'un client par nom, prénom ou téléphone.
 * Règle unique : insensible aux majuscules/accents, téléphone comparé
 * chiffres seuls (06 12… = 0612… = +33 6 12…), résultats triés par nom puis prénom.
 */
export interface SearchableCustomer {
  id: string;
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
}

const norm = (s?: string | null) =>
  (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const digits = (s?: string | null) => (s || '').replace(/\D/g, '');

/** 0612… et +33612… / 0033612… deviennent la même suite de chiffres. */
const phoneKey = (s?: string | null) => {
  const d = digits(s);
  if (d.startsWith('0033')) return d.slice(4);
  if (d.startsWith('33') && d.length >= 11) return d.slice(2);
  if (d.startsWith('0')) return d.slice(1);
  return d;
};

export function sortCustomersByName<T extends SearchableCustomer>(customers: T[]): T[] {
  return [...customers].sort((a, b) =>
    norm(a.last_name).localeCompare(norm(b.last_name), 'fr') ||
    norm(a.first_name).localeCompare(norm(b.first_name), 'fr')
  );
}

export function searchCustomers<T extends SearchableCustomer>(customers: T[], query: string): T[] {
  const sorted = sortCustomersByName(customers);
  const q = norm(query);
  if (!q) return sorted;

  const words = q.split(/\s+/).filter(Boolean);
  const qPhone = /[a-z]/.test(q) ? '' : phoneKey(q);

  return sorted.filter((c) => {
    const name = `${norm(c.first_name)} ${norm(c.last_name)}`;
    if (words.every((w) => name.includes(w))) return true;
    return qPhone.length >= 2 && phoneKey(c.phone).includes(qPhone);
  });
}
