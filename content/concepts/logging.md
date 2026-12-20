---
title: Logging
date: 2023-02-08
lastmod: :git
draft: false
tableOfContents: true
---

The KES server produces two different kinds of logs.

- Error logs
- Audit logs

## Error Logs

The KES server writes an error log event whenever it encounters an unexpected error.
For example, when it detects corrupted backend data.
Each event is one line of `key=value` pairs, as in the audit log below.

## Audit Logs

The KES server also produces an audit log stream. 
The audit log contains one log entry for each server API operation.

```
time=2026-12-20T11:31:13.563Z level=INFO msg="secret key 'a1' created" req.method=PUT req.path=/v1/key/create/a1 req.ip=127.0.0.1 req.identity=d0952abb79d97efaf0a00cef791b4a803a875689f4db8959cf97c4952fcab1ee res.code=200 res.time=201.62µs
```

{{< admonition type="caution">}}
The KES server does **not** record audit logs for operations on the [metrics API]({{< relref "server-api.md#metrics">}}) endpoint. 
Otherwise, querying the KES server metrics would change the metrics.
{{< /admonition >}}

## Configuration Options

The KES server writes error log events to `STDERR` and audit log events to `STDOUT`.
By default, it writes both, at level `INFO`.

The `log.error` and `log.audit` entries of the KES server [configuration file]({{< relref "/tutorials/configuration.md#logging-configuration" >}}) set the level of each log: `DEBUG`, `INFO`, `WARN` or `ERROR`.
`on` is the same as `INFO`; `off` turns the log off.

The KES CLI can subscribe to the server log API and pretty-print the log events:

![](/images/KES-audit-log.png)

## Logs by API

KES exposes error and audit logs as part of its [API]({{< relref "server-api.md#log-api" >}}).
KES clients can connect to the error or audit log stream and obtain new log events remotely via the `kes log` command.

{{< admonition type="caution" >}}
In KES `2025-03-12T09-35-18Z.aursu.1`, the log streams of the API, and so `kes log`, deliver no events.
Read the logs from the server's `STDOUT` and `STDERR`, for example with `journalctl -u kes`.
{{< /admonition >}}


## References

 - [Server API Doc]({{< relref "server-api.md" >}})
 - [Go SDK Doc](https://pkg.go.dev/github.com/minio/kms-go/kes)