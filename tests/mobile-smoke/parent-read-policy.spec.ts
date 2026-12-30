import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
test('parent read receipt is caller-scoped without granting message edits',()=>{const sql=readFileSync('drizzle/migrations/0013_parent_update_read_receipts.sql','utf8');expect(sql).toContain('u.parent_id=auth.uid()');expect(sql).toContain("g.status IN ('accepted','active')");expect(sql).toContain('SET read_at=coalesce(u.read_at,now())');expect(sql).toContain('FROM public,anon');});
