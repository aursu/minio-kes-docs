---
title: kes log
date: 2023-03-03
lastmod: :git
draft: false
tableOfContents: true
---

## Overview

Outputs either audit logs or error logs.
The audit output shows the time, status, identity, IP, endpoint, and latency of each key created, imported or deleted.
The server sends the events at the levels set in `log.audit` and `log.error` of its [configuration]({{< relref "/tutorials/configuration#logging-configuration" >}}); with `off`, nothing is shown.

Logs continue to output until you stop the process.

The output resembles the following:

```sh
Time        Status    Identity                IP                 API                               Latency
17:02:48    200       5135853a5bbb4b6460e8    127.0.0.1          /v1/key/create/my-key             1.9ms
17:02:48    200       5135853a5bbb4b6460e8    127.0.0.1          /v1/key/create/my-key-2           2.3ms
17:02:48    200       5135853a5bbb4b6460e8    127.0.0.1          /v1/key/delete/my-key-2           46µs
```

## Syntax

```sh
kes log              \
    [--audit]        \
    [--error]        \
    [--insecure, -k] \
    [--json]
```

## Parameters

### `--audit`

Outputs audit logs.

This is the default output for the command if not specified.

### `--error`

Outputs error logs.

### `--insecure, -k`

{{< include "_includes/params/insecure.md" >}}

### `--json`

{{< include "_includes/params/json.md" >}}

## Examples

Output audit logs.

```sh {.copy}
kes log
```

Output error logs in JSON format.

```sh {.copy}
kes log --error --json
```
