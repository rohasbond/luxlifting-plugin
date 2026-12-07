// Site checks for luxlifting.eu. The checks themselves live in the admin, with versions: this script downloads the
// current set with your key, runs it on this computer and sends the result back (publishing the layout needs a full
// green run of the current set).
// usage: npm run check (full, luxlifting.eu) · npm run quick · node run.mjs <address> [--quick]
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const API = process.env.LUXLIFTING_API || 'https://luxlifting.eu/manager/api';
const KEY = process.env.LUXLIFTING_KEY;
if (!KEY) {
  console.error('Нет ключа. Задайте переменную окружения LUXLIFTING_KEY (ключ для ИИ-агента из админки: Пользователи → ⋯ → «Ключ для ИИ-агента»).');
  process.exit(2);
}
const headers = { authorization: `Bearer ${KEY}`, 'x-agent': 'checks', 'content-type': 'application/json' };

const res = await fetch(`${API}/checks`, { headers }).catch((e) => ({ ok: false, status: 0, json: async () => ({ error: e.message }) }));
if (!res.ok) {
  const e = await res.json().catch(() => ({}));
  console.error(`Не удалось получить проверки (${res.status || 'нет связи'}): ${e.error || ''}`);
  process.exit(2);
}
const set = await res.json();
if (!set.files?.['run.mjs']) { console.error('В админке пока нет набора проверок.'); process.exit(2); }

// the downloaded set goes into ./suite, next to node_modules, so it finds playwright-core
const dir = join(dirname(fileURLToPath(import.meta.url)), 'suite');
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir);
for (const [name, body] of Object.entries(set.files)) writeFileSync(join(dir, name), body);
console.log(`Набор проверок v${set.version}: ${set.checks} проверок${set.note ? ` (${set.note})` : ''}\n`);

const args = process.argv.slice(2);
const origin = (args[0] && !args[0].startsWith('--') ? args[0] : 'https://luxlifting.eu').replace(/\/$/, '');
const quick = args.includes('--quick');
let out = '';
const child = spawn(process.execPath, [join(dir, 'run.mjs'), ...args], { stdio: ['inherit', 'pipe', 'inherit'] });
child.stdout.on('data', (d) => { process.stdout.write(d); out += d; });
const code = await new Promise((r) => child.on('close', r));

const lines = out.split('\n');
const results = lines.filter((l) => /^(PASS|FAIL)\s/.test(l));
const failed = results.filter((l) => l.startsWith('FAIL')).map((l) => l.replace(/^FAIL\s+/, ''));
if (results.length) {
  const body = { version: set.version, origin, quick, passed: results.length - failed.length, total: results.length, failed, output: out.slice(-30000) };
  const r = await fetch(`${API}/checks/runs`, { method: 'POST', headers, body: JSON.stringify(body) }).catch(() => null);
  console.log(r?.ok ? `\nИтог отправлен в админку: ${body.passed} из ${body.total}.` : '\nИтог не удалось отправить в админку: публикация вёрстки его не увидит. Запустите проверку ещё раз.');
}
process.exit(code ?? 1);
