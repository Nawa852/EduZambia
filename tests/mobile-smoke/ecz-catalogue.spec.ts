import { test,expect } from '@playwright/test';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
test('catalogue separates RE subject codes from years and deduplicates source links',()=>{const dir=mkdtempSync(join(tmpdir(),'ecz-catalogue-'));try{writeFileSync(join(dir,'input.html'),'<a href="https://drive.google.com/uc?id=re-code">G12 R.E 2044 2017 GCE</a><a href="https://drive.google.com/uc?id=math">G12 ECZ Mathematics 2024 P1 GCE</a><a href="https://drive.google.com/uc?id=math">G12 ECZ Mathematics 2024 P1 GCE</a>');execFileSync('python3',['scripts/ecz/catalogue.py',join(dir,'input.html'),join(dir,'out.json'),join(dir,'out.csv')]);const rows=JSON.parse(readFileSync(join(dir,'out.json'),'utf8'));expect(rows).toHaveLength(2);expect(rows[0].subject).toBe('R.E 2044');expect(rows[0].year).toBe('2017');expect(rows[1].year).toBe('2024');expect(rows[1].index_status).toBe('catalogued');}finally{rmSync(dir,{recursive:true,force:true});}});
