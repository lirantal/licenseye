# licenseye

[![view on npm](http://img.shields.io/npm/v/licenseye.svg)](https://www.npmjs.org/package/licenseye)
[![view on npm](http://img.shields.io/npm/l/licenseye.svg)](https://www.npmjs.org/package/licenseye)
[![npm module downloads](http://img.shields.io/npm/dt/licenseye.svg)](https://www.npmjs.org/package/licenseye)
[![Node.js CI](https://github.com/lirantal/licenseye/actions/workflows/ci.yml/badge.svg)](https://github.com/lirantal/licenseye/actions/workflows/ci.yml)


Node.js CLI tool to visualize an aggregate list of your project's dependencies' licenses.

![licenseye-screencast](https://media.giphy.com/media/y1D0SLr9kQ9l6/giphy.gif)

# Install

```bash
npm install -g licenseye
```

# Usage

In any valid Node.js project that contains a *node_modules/* directory you can run licenseye:

```bash
$ licenseye
```

The `--json` flag is available in licenseye 2.1.0 and later. It writes the
aggregated license counts to standard output for scripts:

```bash
$ licenseye --json
```

The output maps each license name to its package count, for example:

```json
{
  "MIT": 2,
  "ISC": 1
}
```

JSON mode omits the chart and progress messages. Missing or empty `node_modules/`
produces `{}`. If the license scanner reports an error, the command writes the
error to standard error, exits with a nonzero status, and omits the JSON summary.

# Related

* [licensewatch](https://github.com/lirantal/licensewatch) - event-emitter Node.js library that recurses a *node_modules/* directory to fetch license information.

# License

MIT @ [Liran Tal](https://github.com/lirantal)

## Documentation

- [Project documentation](./docs/README.md) - development, testing, architecture, and conventions.

## Contributing

Please consult [CONTRIBUTING](./CONTRIBUTING.md) for guidelines on contributing to this project.
