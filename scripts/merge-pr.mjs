import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const REPOSITORY = 'peterkreutz2-ctrl/paolo-sms-website';
const WORKFLOW = 'Website auf GitHub Pages';
const SKIPPED_PR_JOBS = new Set(['deploy', 'live-check']);

// Kein Shell-Aufruf und keine Pipeline: Jeder fehlgeschlagene gh-Befehl
// beendet den Ablauf, bevor ein Merge versucht wird.
export function createGhRunner(spawn = spawnSync) {
  return (args) => {
    const result = spawn('gh', args, {
      encoding: 'utf8',
      timeout: 15 * 60 * 1000,
      windowsHide: true,
    });
    if (result.error || result.signal || result.status !== 0) {
      throw new Error(
        `GitHub CLI abgebrochen (${result.signal ?? result.status ?? 'Startfehler'}): ` +
        (result.error?.message ?? result.stderr?.trim() ?? ''),
      );
    }
    return result.stdout;
  };
}

function parseJson(output) {
  try {
    return JSON.parse(output);
  } catch {
    throw new Error('GitHub CLI liefert kein gültiges JSON. Kein Merge.');
  }
}

function requireOpenPr(pr) {
  if (
    pr?.state !== 'OPEN' || pr.isDraft !== false ||
    pr.baseRefName !== 'main' || !/^[a-f0-9]{40}$/i.test(pr.headRefOid ?? '')
  ) {
    throw new Error('Erwartet wird ein offener, nicht als Entwurf markierter PR gegen main.');
  }
}

function requireGreenChecks(checks) {
  if (!Array.isArray(checks) || checks.length === 0) {
    throw new Error('Keine CI-Ergebnisse vorhanden. Kein Merge.');
  }
  const builds = checks.filter((check) =>
    check?.name === 'build' && check.workflow === WORKFLOW &&
    check.event === 'pull_request',
  );
  if (builds.length !== 1 || builds[0].bucket !== 'pass') {
    throw new Error('Der erfolgreiche Website-Build für diesen Pull Request fehlt.');
  }
  for (const check of checks) {
    if (check?.bucket === 'pass') continue;
    // Diese beiden Jobs veröffentlichen erst nach dem Merge und werden in
    // PR-Läufen absichtlich übersprungen. Andere übersprungene Checks sperren.
    if (
      check?.bucket === 'skipping' && check.workflow === WORKFLOW &&
      check.event === 'pull_request' && SKIPPED_PR_JOBS.has(check.name)
    ) continue;
    throw new Error(`CI-Prüfung nicht erfolgreich: ${check?.name ?? 'unbekannt'} (${check?.bucket ?? 'unbekannt'}).`);
  }
}

export function mergePullRequest(number, runGh = createGhRunner()) {
  if (!/^[1-9][0-9]*$/.test(String(number))) {
    throw new Error('Aufruf: npm run pr:merge -- <PR-Nummer>');
  }
  const prNumber = String(number);
  const target = [prNumber, '--repo', REPOSITORY];
  const readPr = () => parseJson(runGh([
    'pr', 'view', ...target,
    '--json', 'state,isDraft,baseRefName,headRefOid',
  ]));
  const initial = readPr();
  requireOpenPr(initial);

  // --watch kann fehlschlagen, bevor JSON verfügbar ist. Auch diesen Exit-Code
  // ausdrücklich prüfen; kein nachfolgender Shell-Befehl darf ihn verdecken.
  runGh(['pr', 'checks', ...target, '--watch', '--fail-fast']);
  const checks = parseJson(runGh([
    'pr', 'checks', ...target, '--json', 'name,bucket,workflow,event',
  ]));
  requireGreenChecks(checks);

  const current = readPr();
  requireOpenPr(current);
  if (current.headRefOid !== initial.headRefOid) {
    throw new Error('Der PR wurde während der Prüfung geändert. Erneut prüfen; kein Merge.');
  }

  // GitHub prüft den Head auch atomar beim Merge. Ein weiterer Push nach dem
  // letzten Lesen darf nicht mit den Ergebnissen des alten Commits durchgehen.
  return runGh([
    'pr', 'merge', ...target, '--merge', '--delete-branch',
    '--match-head-commit', initial.headRefOid,
  ]);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    if (process.argv.length !== 3) throw new Error('Aufruf: npm run pr:merge -- <PR-Nummer>');
    console.log(mergePullRequest(process.argv[2]));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
