# licenseye

## 2.2.1

### Patch Changes

- [#37](https://github.com/lirantal/licenseye/pull/37) [`a44d90b`](https://github.com/lirantal/licenseye/commit/a44d90b06b372c6fdb8dda96073d0e3226d47c0d) Thanks [@lord7a7](https://github.com/lord7a7)! - Scan the current project's dependencies even when the directory name contains glob characters like brackets. Previously the CLI could report a neighboring project's licenses or miss installed packages.

## 2.2.0

### Minor Changes

- [#34](https://github.com/lirantal/licenseye/pull/34) [`58d2356`](https://github.com/lirantal/licenseye/commit/58d2356977506e5b2bd070ffca114dc5edfdf599) Thanks [@litil22](https://github.com/litil22)! - Add a --csv option for aggregated license counts with a header, escaped license labels, and no progress output.

### Patch Changes

- [#31](https://github.com/lirantal/licenseye/pull/31) [`28395df`](https://github.com/lirantal/licenseye/commit/28395dfa6927261960dc9c610c3eea03eb4e7152) Thanks [@sogav21](https://github.com/sogav21)! - Clarify license scan failures and empty results by naming the project's `node_modules` directory.

## 2.1.0

### Minor Changes

- [#27](https://github.com/lirantal/licenseye/pull/27) [`c19f449`](https://github.com/lirantal/licenseye/commit/c19f4490307e82e01954de2a726b946011f1650c) Thanks [@tstotzer](https://github.com/tstotzer)! - Add `--json` to print aggregated license counts to standard output without terminal artwork.

## 2.0.4

### Patch Changes

- [#19](https://github.com/lirantal/licenseye/pull/19) [`ae2dd89`](https://github.com/lirantal/licenseye/commit/ae2dd8939fda024510cce4fd26904749ac6a2b08) Thanks [@lirantal](https://github.com/lirantal)! - Replace the GitHub-sourced chart dependency with a local formatter, preserving
  license chart alignment, scaling, colors, and descending count order. This enables
  registry-only npm installs with Git dependencies disabled.
