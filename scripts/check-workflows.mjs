import { readFileSync, readdirSync } from 'node:fs';

const workflowDir = '.github/workflows';
const workflowFiles = readdirSync(workflowDir)
  .filter((name) => name.endsWith('.yml') || name.endsWith('.yaml'))
  .sort();
if (workflowFiles.length === 0) throw new Error('no GitHub workflows found');

for (const name of workflowFiles) {
  const source = readFileSync(`${workflowDir}/${name}`, 'utf8');
  for (const match of source.matchAll(/^\s*-?\s*uses:\s*([^\s#]+)/gm)) {
    const action = match[1];
    if (!/@[0-9a-f]{40}$/.test(action)) {
      throw new Error(`${name} uses a mutable action reference: ${action}`);
    }
  }
}

const candidate = readFileSync(`${workflowDir}/candidate.yml`, 'utf8');
if (!/^    runs-on: ubuntu-24\.04$/m.test(candidate) || !/^      GOAMD64: v1$/m.test(candidate)) {
  throw new Error('candidate.yml must pin the Ubuntu 24.04 / amd64 v1 publication baseline');
}
for (const required of ['make release-ci', 'candidate-evidence.json', 'verify-release-candidate.sh', 'release-candidate-${{ github.sha }}']) {
  if (!candidate.includes(required)) throw new Error(`candidate.yml is missing ${required}`);
}

const ignoredPaths = new Set(readFileSync('.gitignore', 'utf8').split(/\r?\n/));
if (!ignoredPaths.has('/results.sarif')) {
  throw new Error('Gitleaks results.sarif must be ignored before candidate binaries are built');
}

const release = readFileSync(`${workflowDir}/release.yml`, 'utf8');
for (const forbidden of ['make release-ci', 'make build', 'go build']) {
  if (release.includes(forbidden)) throw new Error(`release.yml rebuilds the candidate via ${forbidden}`);
}
for (const required of [
  'bash scripts/ci/install-dependencies.sh release',
  'git cat-file -t',
  'candidate.yml',
  'gh run download',
  'verify-release-candidate.sh',
  'check-publication-security.py',
  'Retain publication security evidence',
]) {
  if (!release.includes(required)) throw new Error(`release.yml is missing ${required}`);
}
if (release.indexOf('check-publication-security.py') > release.indexOf('gh release create') ||
    release.includes('continue-on-error: true')) {
  throw new Error('publication security must block publication of a failing candidate');
}

for (const name of ['ci.yml', 'candidate.yml', 'nightly.yml', 'release.yml']) {
  const source = readFileSync(`${workflowDir}/${name}`, 'utf8');
  if (!source.includes('go-version: "1.27.5"')) {
    throw new Error(`${name} does not pin Go 1.27.5`);
  }
}

for (const [name, profile] of [['ci.yml', 'check'], ['nightly.yml', 'check'],
  ['candidate.yml', 'candidate'], ['release.yml', 'release']]) {
  const source = readFileSync(`${workflowDir}/${name}`, 'utf8');
  if (!source.includes(`run: bash scripts/ci/install-dependencies.sh ${profile}\n`)) {
    throw new Error(`${name} must use the bounded ${profile} dependency profile`);
  }
}

console.log(`workflow check passed: ${workflowFiles.length} workflow(s), immutable action refs`);
