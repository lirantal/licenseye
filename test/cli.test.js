'use strict'

const { test } = require('node:test')
const assert = require('node:assert/strict')
const { execFileSync, spawnSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { square } = require('figures')

test('built CLI reports license counts from a fixture project', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'licenseye-'))
  try {
    for (const [name, license] of [['one', 'MIT'], ['two', 'MIT'], ['three', 'ISC']]) {
      const modulePath = path.join(directory, 'node_modules', name)
      fs.mkdirSync(modulePath, { recursive: true })
      fs.writeFileSync(path.join(modulePath, 'package.json'), JSON.stringify({ name, license }))
    }
    const output = execFileSync(process.execPath, [path.resolve(__dirname, '../dist.js')], {
      cwd: directory,
      encoding: 'utf8',
      timeout: 10000,
      env: { ...process.env, FORCE_COLOR: '0' }
    })
    assert.equal(output, `  MIT | ${square.repeat(30)} | 2\n  ISC | ${square.repeat(15)}${' '.repeat(15)} | 1\n\n`)
  } finally {
    fs.rmSync(directory, { recursive: true, force: true })
  }
})

function fixture (t, packages = []) {
  const temporaryRoot = fs.realpathSync(os.tmpdir())
  const directory = fs.mkdtempSync(path.join(temporaryRoot, 'licenseye-json-'))
  t.after(() => {
    assert.equal(path.dirname(directory), temporaryRoot)
    fs.rmSync(directory, { recursive: true, force: true })
  })
  for (const [name, license] of packages) {
    const modulePath = path.join(directory, 'node_modules', name)
    fs.mkdirSync(modulePath, { recursive: true })
    fs.writeFileSync(path.join(modulePath, 'package.json'), JSON.stringify({ name, license }))
  }
  return directory
}

function machineOutput (directory, ...args) {
  const env = { ...process.env, FORCE_COLOR: '1' }
  delete env.NO_COLOR
  delete env.NODE_DISABLE_COLORS
  return spawnSync(process.execPath, [path.resolve(__dirname, '../dist.js'), ...args], {
    cwd: directory,
    encoding: 'utf8',
    timeout: 10000,
    env
  })
}

test('built CLI emits only JSON license counts with --json', (t) => {
  const label = 'custom "license"\nwith Unicode: \u00e9'
  const directory = fixture(t, [['one', 'MIT'], ['two', 'MIT'], ['three', label]])
  const result = machineOutput(directory, '--json')
  assert.ifError(result.error)
  assert.equal(result.status, 0)
  assert.equal(result.stderr, '')
  assert.deepEqual(JSON.parse(result.stdout), { MIT: 2, [label]: 1 })
  assert.ok(result.stdout.endsWith('\n'))
})

test('built CLI treats brackets in the project directory literally', (t) => {
  const root = fixture(t)
  // If the project path is part of the glob, [app] matches the sibling a.
  for (const [project, license] of [['[app]', 'MIT'], ['a', 'ISC']]) {
    const modulePath = path.join(root, project, 'node_modules', 'dependency')
    fs.mkdirSync(modulePath, { recursive: true })
    fs.writeFileSync(path.join(modulePath, 'package.json'), JSON.stringify({ name: 'dependency', license }))
  }

  const result = machineOutput(path.join(root, '[app]'), '--json')
  assert.ifError(result.error)
  assert.equal(result.status, 0)
  assert.equal(result.stderr, '')
  assert.deepEqual(JSON.parse(result.stdout), { MIT: 1 })
})

for (const withModules of [false, true]) {
  test(`built CLI emits an empty JSON object with ${withModules ? 'empty' : 'missing'} node_modules`, (t) => {
    const directory = fixture(t)
    if (withModules) fs.mkdirSync(path.join(directory, 'node_modules'))
    const result = machineOutput(directory, '--json')
    assert.ifError(result.error)
    assert.equal(result.status, 0)
    assert.equal(result.stderr, '')
    assert.deepEqual(JSON.parse(result.stdout), {})
  })
}

test('built CLI fails without a JSON summary when a package cannot be read', (t) => {
  const directory = fixture(t, [['one', 'MIT']])
  fs.mkdirSync(path.join(directory, 'node_modules', 'broken', 'package.json'), { recursive: true })
  const result = machineOutput(directory, '--json')
  assert.ifError(result.error)
  assert.equal(result.status, 1)
  assert.equal(result.stdout, '')
  assert.ok(result.stderr.startsWith(`Unable to scan licenses in ${path.join(directory, 'node_modules')}: `), result.stderr)
  assert.match(result.stderr, /EISDIR/)
})

test('built CLI emits deterministic CSV license counts with --csv', (t) => {
  const label = 'custom, "license"\r\nwith Unicode: \u00e9'
  const formula = '=1+1'
  const directory = fixture(t, [['one', 'MIT'], ['two', 'MIT'], ['three', 'ISC'], ['four', label], ['five', formula]])
  const result = machineOutput(directory, '--csv')
  assert.ifError(result.error)
  assert.equal(result.status, 0)
  assert.equal(result.stderr, '')
  assert.equal(result.stdout, 'license,count\r\n=1+1,1\r\nISC,1\r\nMIT,2\r\n"custom, ""license""\r\nwith Unicode: \u00e9",1\r\n')
})

test('built CLI quotes each CSV delimiter independently', (t) => {
  const directory = fixture(t, [
    ['one', 'comma,label'],
    ['two', 'cr\ronly'],
    ['three', 'lf\nonly'],
    ['four', 'quote"only']
  ])
  const result = machineOutput(directory, '--csv')
  assert.ifError(result.error)
  assert.equal(result.status, 0)
  assert.equal(result.stderr, '')
  assert.equal(result.stdout, 'license,count\r\n"comma,label",1\r\n"cr\ronly",1\r\n"lf\nonly",1\r\n"quote""only",1\r\n')
})

for (const withModules of [false, true]) {
  test(`built CLI emits only the CSV header with ${withModules ? 'empty' : 'missing'} node_modules`, (t) => {
    const directory = fixture(t)
    if (withModules) fs.mkdirSync(path.join(directory, 'node_modules'))
    const result = machineOutput(directory, '--csv')
    assert.ifError(result.error)
    assert.equal(result.status, 0)
    assert.equal(result.stderr, '')
    assert.equal(result.stdout, 'license,count\r\n')
  })
}

test('built CLI fails without a CSV summary when a package cannot be read', (t) => {
  const directory = fixture(t, [['one', 'MIT']])
  fs.mkdirSync(path.join(directory, 'node_modules', 'broken', 'package.json'), { recursive: true })
  const result = machineOutput(directory, '--csv')
  assert.ifError(result.error)
  assert.equal(result.status, 1)
  assert.equal(result.stdout, '')
  assert.ok(result.stderr.startsWith(`Unable to scan licenses in ${path.join(directory, 'node_modules')}: `), result.stderr)
  assert.match(result.stderr, /EISDIR/)
})

test('built CLI rejects conflicting JSON and CSV output flags', (t) => {
  const directory = fixture(t, [['one', 'MIT']])
  for (const args of [['--csv', '--json'], ['--json', '--csv']]) {
    const result = machineOutput(directory, ...args)
    assert.ifError(result.error)
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
    assert.match(result.stderr, /Choose either --json or --csv, not both/)
  }
})
