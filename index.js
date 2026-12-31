#! /usr/bin/env node
'use strict'

const LicenseWatch = require('licensewatch')
const path = require('path')
const bars = require('./histogram')
const figures = require('figures')
const chalk = require('chalk')
const ora = require('ora')
const args = process.argv.slice(2)
const jsonOutput = args.includes('--json')
const csvOutput = args.includes('--csv')
const machineOutput = jsonOutput || csvOutput

if (jsonOutput && csvOutput) {
  console.error('Choose either --json or --csv, not both')
  process.exit(1)
}

const spinner = ora('Crunching licenses')
if (!machineOutput) spinner.start()
let scanFailed = false

const displayPath = path.join(process.cwd(), 'node_modules')
// Keep the working directory out of the glob so its name is always literal.
const licenses = new LicenseWatch('node_modules/**/package.json')
licenses.fetch()

licenses.on('licensesSummary', (data) => {
  if (machineOutput) {
    if (!scanFailed) {
      const counts = (data && data.licenses) || {}
      if (jsonOutput) {
        console.log(JSON.stringify(counts, null, 2))
      } else {
        process.stdout.write(formatCsv(counts))
      }
    }
    return
  }

  if (data === undefined || (data && data.maxLicense && data.maxLicense.count === 0)) {
    return spinner.warn(`No licenses found in ${displayPath}. Check that your dependencies are installed.`)
  }

  // use 1s setTimeout to simulate animation effect
  setTimeout(() => {
    spinner.stop()
    console.log(bars(data.licenses, { bar: chalk.green(figures.square), width: 30, sort: true }))
    spinner.succeed(`Found ${chalk.green(data.maxLicense.name)} with highest count of ${chalk.green(data.maxLicense.count)}`)
  }, 1000)
})

licenses.on('error', (error) => {
  const message = `Unable to scan licenses in ${displayPath}`
  if (machineOutput) {
    process.exitCode = 1
    if (scanFailed) return
    scanFailed = true
    console.error(`${message}: ${error}`)
    return
  }
  spinner.fail(`${message}: ${error}`)
})

// Quote CSV fields containing commas, quotes or line breaks, preserving the label itself.
function formatCsv (counts) {
  const rows = ['license,count']
  for (const name of Object.keys(counts).sort()) {
    const label = /[",\r\n]/.test(name) ? '"' + name.replace(/"/g, '""') + '"' : name
    rows.push(label + ',' + counts[name])
  }
  return rows.join('\r\n') + '\r\n'
}
