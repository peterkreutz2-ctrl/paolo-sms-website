import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { createGhRunner, mergePullRequest } from '../scripts/merge-pr.mjs';

const HEAD = 'a'.repeat(40);
const PR = { state: 'OPEN', isDraft: false, baseRefName: 'main', headRefOid: HEAD };
const BUILD = { name: 'build', workflow: 'Website auf GitHub Pages', event: 'pull_request', bucket: 'pass' };
const skipped = (name) => ({ ...BUILD, name, bucket: 'skipping' });

function scenario({ checks = [BUILD, skipped('deploy'), skipped('live-check')], initial = PR, current = PR, watchError, jsonError, mergeError } = {}) {
  const calls = [];
  let views = 0;
  const runGh = (args) => {
    calls.push(args);
    if (args[1] === 'view') return JSON.stringify(views++ === 0 ? initial : current);
    if (args[1] === 'checks' && args.includes('--watch')) {
      if (watchError) throw new Error(watchError);
      return 'CI beendet';
    }
    if (args[1] === 'checks') {
      if (jsonError) throw new Error(jsonError);
      return typeof checks === 'string' ? checks : JSON.stringify(checks);
    }
    if (args[1] === 'merge') {
      if (mergeError) throw new Error(mergeError);
      return 'merged';
    }
    throw new Error('Unerwarteter gh-Aufruf');
  };
  return { calls, run: () => mergePullRequest('54', runGh) };
}

function refuses(options) {
  const fixture = scenario(options);
  assert.throws(fixture.run);
  assert.equal(fixture.calls.some((args) => args[1] === 'merge'), false, 'Ein blockierter PR darf keinen Merge-Aufruf auslösen');
}

test('grüne PR-CI: genau der geprüfte Commit wird ohne Umgehungsoption gemergt', () => {
  const fixture = scenario();
  assert.equal(fixture.run(), 'merged');
  const merge = fixture.calls.at(-1);
  assert.deepEqual(merge, [
    'pr', 'merge', '54', '--repo', 'peterkreutz2-ctrl/paolo-sms-website',
    '--merge', '--delete-branch', '--match-head-commit', HEAD,
  ]);
});

test('der fehlgeschlagene CI-Wartebefehl stoppt vor jedem weiteren Schritt', () => {
  const fixture = scenario({ watchError: 'CI rot' });
  assert.throws(fixture.run, /CI rot/);
  assert.equal(fixture.calls.length, 2);
  assert.equal(fixture.calls.some((args) => args[1] === 'merge'), false);
});

for (const bucket of ['fail', 'pending', 'cancel', 'skipping', 'unknown']) {
  test(`Website-Build ${bucket}: kein Merge`, () => refuses({ checks: [{ ...BUILD, bucket }] }));
}

test('fehlender Build und ausschließlich übersprungene Deploy-Jobs: kein Merge', () => refuses({ checks: [skipped('deploy'), skipped('live-check')] }));
test('Build aus falschem Workflow: kein Merge', () => refuses({ checks: [{ ...BUILD, workflow: 'anderer Workflow' }] }));
test('Push-Build statt PR-Build: kein Merge', () => refuses({ checks: [{ ...BUILD, event: 'push' }] }));
test('widersprüchliche doppelte Build-Ergebnisse: kein Merge', () => refuses({ checks: [BUILD, { ...BUILD, bucket: 'fail' }] }));
test('fehlende Checks: kein Merge', () => refuses({ checks: [] }));
test('unbekanntes JSON-Format: kein Merge', () => refuses({ checks: {} }));
test('ungültiges JSON: kein Merge', () => refuses({ checks: 'keine Daten' }));
test('API-Fehler bei der Ergebnisabfrage: kein Merge', () => refuses({ jsonError: 'GitHub nicht erreichbar' }));
test('übersprungener zusätzlicher Check: kein Merge', () => refuses({ checks: [BUILD, { ...skipped('security') }] }));
test('fehlgeschlagener zusätzlicher Check: kein Merge', () => refuses({ checks: [BUILD, { ...BUILD, name: 'security', bucket: 'fail' }] }));
test('neuer Commit während der Prüfung: kein Merge', () => refuses({ current: { ...PR, headRefOid: 'b'.repeat(40) } }));
test('nachträglich geändertes Merge-Ziel: kein Merge', () => refuses({ current: { ...PR, baseRefName: 'anderer-branch' } }));

for (const initial of [{ ...PR, state: 'CLOSED' }, { ...PR, isDraft: true }, { ...PR, baseRefName: 'anderer-branch' }, { ...PR, headRefOid: '' }]) {
  test(`ungültiger PR-Zustand ${JSON.stringify(initial)}: kein Merge`, () => refuses({ initial }));
}

test('GitHub lehnt den Merge ab: Fehler bleibt sichtbar', () => {
  const fixture = scenario({ mergeError: 'Head wurde geändert' });
  assert.throws(fixture.run, /Head wurde geändert/);
  assert.equal(fixture.calls.filter((args) => args[1] === 'merge').length, 1);
});

for (const status of [1, 8, null]) {
  test(`gh-Exit-Code ${status} wird nicht als Erfolg behandelt`, () => {
    const runner = createGhRunner(() => ({ status, stdout: 'scheinbar grün', stderr: 'fehlgeschlagen' }));
    assert.throws(() => runner(['pr', 'checks', '--watch']));
  });
}

test('Startfehler und Zeitüberschreitung der GitHub CLI bleiben Fehler', () => {
  for (const result of [{ error: new Error('ENOENT'), status: null }, { status: null, signal: 'SIGTERM' }]) {
    assert.throws(() => createGhRunner(() => result)(['pr', 'checks']));
  }
});

test('CLI lehnt zusätzliche oder eingeschleuste Optionen vor dem ersten gh-Aufruf ab', () => {
  for (const args of [[], ['54', '--admin'], ['--admin'], ['54; echo merged']]) {
    const result = spawnSync(process.execPath, ['scripts/merge-pr.mjs', ...args], { encoding: 'utf8' });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Aufruf:/);
  }
});
