---
title: kes key ls
date: 2023-03-03
lastmod: :git
draft: false
tableOfContents: true
---

{{< admonition title="Command deprecated" type="important" >}}
The `kes key ls` command has been deprecated as of KES release `2024-06-17T15-47-05Z`.
Use [`kes ls`]({{< relref "/cli/kes-ls/" >}}) instead.
{{< /admonition >}}

## Overview

Return a list of existing cryptographic keys.

Output resembles the following:

```sh
Date Created        Key
     <unknown>      minio-s1
     <unknown>      minio-sse-key
     <unknown>      my-key-1
     <unknown>      my-minio-key
     <unknown>      my-minio-sse-kms-key
     <unknown>      my-minio-sse-s3-key
```

## Syntax

```sh
kes key ls                  \
        [--color <string>]  \
        [--insecure, -k]    \
        [--json]            \
        [<prefix>]
```

## Parameters

### `--color`

{{< include "_includes/params/color.md" >}}

### `--insecure, -k`

{{< include "_includes/params/insecure.md" >}}

### `--enclave, -e`

{{< include "_includes/params/enclave.md" >}}

### `--json`

{{< include "_includes/params/json.md" >}}

### `prefix`

_Optional_

A prefix of the names to list.
Without it, the command lists all names.
The prefix is not a pattern: `*` matches only as the whole argument.

## Examples

List all cryptographic keys for the KES server.

```sh {.copy}
kes key ls
```

List cryptographic keys for the KES server that start with `my-key`.

```sh {.copy}
kes key ls my-key
```
