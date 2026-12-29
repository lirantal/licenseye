#! /usr/bin/env node
'use strict'

const LicenseWatch = require('licensewatch')
const path = require('path')
const bars = require('./histogram')
const figures = require('figures')
const chalk = require('chalk')
const ora = require('ora')
const jsonOutput = process.argv.slice(2).includes('--json')
const spinner = ora('Crunching licenses')
if (!jsonOutput) spinner.start()
let scanFailed = false

const nodeModules = process.cwd() + '/node_modules'
const displayPath = path.normalize(nodeModules)
const licenses = new LicenseWatch(nodeModules + '/**/package.json')
licenses.fetch()

licenses.on('licensesSummary', (data) => {
  if (jsonOutput) {
    if (!scanFailed) console.log(JSON.stringify((data && data.licenses) || {}, null, 2))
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
  if (jsonOutput) {
    process.exitCode = 1
    if (scanFailed) return
    scanFailed = true
    console.error(`${message}: ${error}`)
    return
  }
  spinner.fail(`${message}: ${error}`)
})
