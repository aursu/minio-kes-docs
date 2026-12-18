---
title: kes update
date: 2023-03-03
lastmod: :git
draft: false
tableOfContents: true
---

## Overview

Update the KES binary to a different version.

The binaries come from the [aursu/minio-kes releases](https://github.com/aursu/minio-kes/releases).
KES verifies each download with the fork's minisign release key unless you pass another key with `--minisign-key`.

## Syntax

```sh
kes update                      \
        [--arch <string>]       \
        [--downgrade, -d]       \
        [--insecure, -k]        \
        [--minisign-key <key>]  \
        [--os <string>]         \
        [--output, -o <path>]   \
        [<version>]
```

## Parameters

### `--arch`

Download the binary for the specified system architecture.

Valid architectures:

- `amd64`
- `arm64`

### `--downgrade, -d`

Allow the new binary to be a previous version.

### `--insecure, -k`

{{< include "_includes/params/insecure.md" >}}

### `--minisign-key`

Verify the downloaded binary with the specified minisign public key.

### `--os`

Download the binary for the specified operating system.

Valid operating systems:

- `linux`

### `--output, -o`

Save the new binary to the specified file path instead of replacing the current KES binary.

## Examples

Download the latest binary and replace the current one:

```sh {.copy}
kes update
```

Download a specific binary version and replace the current one:

```sh {.copy}
kes update 2025-03-12T09-35-18Z.aursu.1
```

Download an older binary version and replace the current one:

```sh {.copy}
kes update --downgrade 2025-03-12T09-35-18Z.aursu.1
```

Download the latest binary for Linux on `arm64` and save it to a file, keeping the current binary in place:

```sh {.copy}
kes update -o ./kes-linux-arm64 --os linux --arch arm64
```
