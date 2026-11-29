import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';

function query(sql: string) {
  return JSON.parse(execFileSync('lovable',['supabase','query',sql,'--json'],{encoding:'utf8'})).rows;
}
test('class enrollment policies retain owner and teacher checks without recursive class reads', () => {
  const rows = query("select cmd,qual,with_check from pg_policies where schemaname='public' and tablename='class_enrollments'");
  expect(rows).toHaveLength(4);
  expect(rows.find((row: {cmd:string}) => row.cmd === 'SELECT').qual).toContain('student_id');
  for (const row of rows) {
    expect(`${row.qual || ''}${row.with_check || ''}`).toContain('teacher_owns_class(class_id)');
    expect(`${row.qual || ''}${row.with_check || ''}`).not.toMatch(/FROM classes/);
  }
});
test('guardian recipient lookup rejects unrelated teachers and requires active learner enrollment', () => {
  const [row] = query("select pg_get_functiondef('public.get_teacher_guardian_recipients(uuid)'::regprocedure) as definition");
  expect(row.definition).toContain("ce.status = 'active'");
  expect(row.definition).toContain('c.teacher_id = auth.uid()');
  expect(row.definition).toContain("status IN ('active','accepted')");
  expect(row.definition).toContain("RAISE EXCEPTION 'You do not teach this learner'");
});
test('pending invitations work without an unknown parent phone number', () => {
  const [row] = query("select column_default from information_schema.columns where table_schema='public' and table_name='guardian_links' and column_name='phone'");
  expect(row.column_default).toBe("''::text");
});