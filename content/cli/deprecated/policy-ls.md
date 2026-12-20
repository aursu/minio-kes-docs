---
title: kes policy ls
date: 2023-03-03
lastmod: :git
draft: false
tableOfContents: true
---

{{< admonition title="Command deprecated" type="important" >}}
The `kes policy ls` command has been deprecated as of KES release `2024-06-17T15-47-05Z`.
Use [`kes ls`]({{< relref "/cli/kes-ls/" >}}) instead.
{{< /admonition >}}

## Overview

Outputs a list of policies on the KES server.

The output resembles the following:

```sh
Date Created        Policy
2023-03-07 17:17:05 my-app
```

## Syntax

```sh
kes policy ls                       \
           [--color <string>]       \
           [--insecure, -k]         \
           [--json]                 \
           [<prefix>]
```

## Parameters

### `--color`

{{< include "_includes/params/color.md" >}}

### `--insecure, -k`

{{< include "_includes/params/insecure.md" >}}

### `--json`

{{< include "_includes/params/json.md" >}}

### `prefix`

_Optional_

A prefix of the names to list.
Without it, the command lists all names.
The prefix is not a pattern: `*` matches only as the whole argument.

## Examples

List all policies:

```sh {.copy}
kes policy ls
```

List the policies whose names start with a prefix:

```sh {.copy}
kes policy ls my-policy
```