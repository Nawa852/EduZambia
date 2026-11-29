import { test, expect } from '@playwright/test';
import { canReadImportedMaterial } from '../../src/lib/openMaterialPermissions';

test('copied text requires licence and attribution; source links cannot be read as imported books', () => {
  const book={import_status:'imported',content:'Nalata kubala.',license_url:'https://creativecommons.org/licenses/by/3.0/',attribution:'Letta Machoga'};
  expect(canReadImportedMaterial(book)).toBe(true);
  expect(canReadImportedMaterial({...book,license_url:null})).toBe(false);
  expect(canReadImportedMaterial({...book,attribution:null})).toBe(false);
  expect(canReadImportedMaterial({...book,import_status:'link_only'})).toBe(false);
  expect(canReadImportedMaterial({...book,license_url:'https://creativecommons.org/licenses/by-nc/3.0/'})).toBe(false);
});