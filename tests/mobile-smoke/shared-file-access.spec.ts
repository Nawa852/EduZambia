import { test, expect } from '@playwright/test';
import { ownerSharedFile } from '../../supabase/functions/shared-file-access/rules';
test('private files are never authorized by a private resource record', () => {
  expect(ownerSharedFile('owner/private.txt', { user_id: 'owner', is_public: false })).toBe(false);
});
test('only the file owner can authorize sharing, not a forged record', () => {
  expect(ownerSharedFile('owner/shared.txt', { user_id: 'owner', is_public: true })).toBe(true);
  expect(ownerSharedFile('owner/private.txt', { user_id: 'outsider', is_public: true })).toBe(false);
  expect(ownerSharedFile('owner/private.txt', null)).toBe(false);
});
