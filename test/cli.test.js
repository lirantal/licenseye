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

function jsonOutput (directory) {
  const env = { ...process.env, FORCE_COLOR: '1' }
  delete env.NO_COLOR
  delete env.NODE_DISABLE_COLORS
  return spawnSync(process.execPath, [path.resolve(__dirname, '../dist.js'), '--json'], {
    cwd: directory,
    encoding: 'utf8',
    timeout: 10000,
    env
  })
}

test('built CLI emits only JSON license counts with --json', (t) => {
  const label = 'custom "license"\nwith Unicode: \u00e9'
  const directory = fixture(t, [['one', 'MIT'], ['two', 'MIT'], ['three', label]])
  const result = jsonOutput(directory)
  assert.ifError(result.error)
  assert.equal(result.status, 0)
  assert.equal(result.stderr, '')
  assert.deepEqual(JSON.parse(result.stdout), { MIT: 2, [label]: 1 })
  assert.ok(result.stdout.endsWith('\n'))
})

for (const withModules of [false, true]) {
  test(`built CLI emits an empty JSON object with ${withModules ? 'empty' : 'missing'} node_modules`, (t) => {
    const directory = fixture(t)
    if (withModules) fs.mkdirSync(path.join(directory, 'node_modules'))
    const result = jsonOutput(directory)
    assert.ifError(result.error)
    assert.equal(result.status, 0)
    assert.equal(result.stderr, '')
    assert.deepEqual(JSON.parse(result.stdout), {})
  })
}

test('built CLI fails without a JSON summary when a package cannot be read', (t) => {
  const directory = fixture(t, [['one', 'MIT']])
  fs.mkdirSync(path.join(directory, 'node_modules', 'broken', 'package.json'), { recursive: true })
  const result = jsonOutput(directory)
  assert.ifError(result.error)
  assert.equal(result.status, 1)
  assert.equal(result.stdout, '')
  assert.ok(result.stderr.startsWith(`Unable to scan licenses in ${path.join(directory, 'node_modules')}: `), result.stderr)
  assert.match(result.stderr, /EISDIR/)
})
