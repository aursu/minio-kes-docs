---
title: Configuration
date: 2023-02-08
lastmod: :git
draft: false
tableOfContents: true
weight: 40
---

This page provides information about KES configuration options for a KES Client and a KES Server.

## KES Client

As a basic standard configuration, a KES client needs to know the

- KES server endpoint
- KES client's own client certificate
- Corresponding private key to the client certificate

You can provide these values in different ways, such as through environment variables at the command line or through a Software Development Kit.

### Command Line

From the command line, use the following environment variables to define the three basic settings.

- The KES server endpoint:
  ```sh {.copy}
  export MINIO_KES_SERVER=https://127.0.0.1:7373
  ```
- The client X.509 certificate:
  ```sh {.copy}
  export MINIO_KES_CERT_FILE=$HOME/client.crt
  ```
- The private key that corresponds to the public key embedded in the certificate:
  ```sh {.copy}
  export MINIO_KES_KEY_FILE=$HOME/client.key
  ```

The CLI also reads the older names `KES_SERVER`, `KES_CLIENT_CERT` and `KES_CLIENT_KEY`.
See [Environment Variables]({{< relref "/concepts/environment-variables" >}}) for the order in which it reads them.

If the server certificate is self-signed, pass `-k` (`--insecure`) to the CLI commands.

### SDK

When using the [Go SDK](https://pkg.go.dev/github.com/minio/kms-go/kes), provide a server endpoint and load the client's private key and certificate:

```Go {.copy}
package main

import (
	"crypto/tls"
	"log"

	"github.com/minio/kms-go/kes"
)

func main() {
	const (
		endpoint = "https://127.0.0.1:7373"
		certFile = "./client.crt"
		keyFile  = "./client.key"
	)
	certificate, err := tls.LoadX509KeyPair(certFile, keyFile)
	if err != nil {
		log.Fatalln(err)
	}

	client := kes.NewClientWithConfig(endpoint, &tls.Config{
		Certificates: []tls.Certificate{certificate},
	})

	// now use the client to perform operations...
	_ = client
}
```

## KES Server

The KES server reads its configuration from a YAML config file.
The file must specify at least:

1. An X.509 certificate (`tls.cert`)
2. The corresponding private key (`tls.key`)
3. The admin identity (`admin.identity`), or `disabled`
4. A key store (`keystore`)

The TCP address (an IP address and port) to listen on is optional.
If neither the config file nor the `--addr` flag sets it, the KES server listens on all available network interfaces on port `7373`.
The `--addr` flag takes precedence over the `address` field in the config file.

The following command starts a KES server with the config file `config.yml`:

```sh {.copy}
kes server --config config.yml
```

The `--cert`, `--key` and `--auth` flags of earlier releases are no longer honored: the server prints a warning and ignores them.
The `--root` flag no longer exists.
Without a config file, only `kes server --dev` starts a server, with an in-memory key store for testing.

### Config File

Customize KES server behavior with a YAML config file. 

The config file is separated into various sections:

 - A general server configuration section including the server address and admin identity.
 - A [TLS section](#tls-configuration) to specify the server key/certificate and TLS proxy configuration.
 - An [API section](#api-configuration) to enable or disable authentication for specific endpoints.
 - A [policy section](#policy-configuration) to control who can perform various API operations.
 - A [cache section](#cache-configuration) to control how long the KES server caches keys in memory.
 - A [logging section](#logging-configuration) to control what log messages write to `STDOUT` and `STDERR`.
 - A [KMS / key store section](#kms-configuration) specifies where to store and fetch keys.

#### TLS Configuration

Use the TLS configuration section to specify the X.509 certificate of the KES server and the corresponding private key:

```yaml {.copy}
tls:
  cert: server.crt
  key:  server.key
```

TLS proxies (`tls.proxy`) are not supported: a configuration that lists `tls.proxy.identities` does not start.
See the [TLS Proxy page]({{< relref "concepts/tls-proxy" >}}).

#### API Configuration

By default, KES requires a client certificate for all API calls.
You can change this behavior for specific API endpoints to allow requests to the endpoints without a certificate.
You can also change the timeout of an API endpoint.

{{< admonition type="caution" >}}
The default behavior of the KES API endpoints should be suitable for most situations.
Only customize endpoints for a specific need.
{{< /admonition >}}

When you disable authentication for at least one endpoint, KES no longer requires a certificate for a client to call _any_ API endpoint.
However, the request must still include a certificate for KES to successfully process a call to any API endpoint that requires authentication.

This change means that on KES servers with at least one endpoint configured to disable authentication, clients do not receive a TLS error on failure, but an HTTP error instead.

Each entry under `api` is an API path as listed in the [API overview]({{< relref "concepts/server-api.md#api-overview" >}}).
Paths that take an argument end with `/`, for example `/v1/key/create/`.

{{< admonition type="warning" >}}
KES applies `skip_auth` to any API path you list, not only to the probes.
With `skip_auth: true` on `/v1/key/create/`, any client that reaches the server can create keys without a certificate.
Only disable authentication for endpoints that expose no keys or secrets:

- `/v1/ready`
- `/v1/status`
- `/v1/metrics`
- `/v1/api`
{{< /admonition >}}

For example, to skip authentication for the endpoints that allow readiness probes and status checks, add the following to the configuration file:

```yaml {.copy}
api:
  /v1/ready:
    skip_auth: true
    timeout:   15s
  /v1/status:
    skip_auth: true
    timeout:   15s
```

See the [Server API]({{< relref "concepts/server-api.md" >}}) page for information on the KES API.

#### Cache Configuration

Use the cache configuration section to specify how the KES server should cache keys fetched from the external KMS.

```yaml {.copy}
cache:
  expiry:
    any:     5m0s
    unused:  20s
    offline: 0s
```

Control how often the KES server has to fetch keys from the external KMS by specifying different expiry values for `any` cached key or `unused` cache keys.

For example, `any: 5m0s` means that a key stays in the cache for at most 5 minutes after the KES server fetched it.
`unused: 20s` means that the KES server removes any key from the cache that has not been used within last 20 seconds.
`offline` sets how long cached keys stay usable while the key store is unreachable; `0s` disables this offline cache.

If `any` is not set, the server uses `5m`; if `unused` is not set, `30s`.

The choice of cache expiry values is a trade-off between security and performance. 
By setting a value of `any: 1m0s`, the KES server has to communicate to the external KMS 5x more often compared to `any: 5m0s`.
However, the `any: 1m0s` setting reduces the time the KES server can act without any control by the external KMS.

The following values may help you make a decision.

|  Security Level  |   any   | unused |
|:-----------------|:-------:|:------:|
| *liberal*        |  `5m0s` | `30s`  |
| *moderate*       |  `1m0s` | `20s`  |
| *conservative*   |   `30s` |  `5s`  |


#### Logging Configuration

Use the log configuration section to specify which log events write to `STDOUT` or `STDERR`.
The KES server distinguishes error and audit log events.
By default, the server writes error events to `STDERR` and audit events to `STDOUT`, both at level `INFO`.

Usually, error events indicate that some configuration or operational error occurred. 
For example, the KES Server logs an error event when fetching a key from the KMS fails for an unexpected reason.

The KES server produces an audit event for each key created, imported or deleted.
The audit event describes the request-response pair and contains information about who issued the request.

```yaml {.copy}
log:
  error: on   # To disable error logging to STDERR - explicitly set it to off
  audit: off  # To disable audit logging to STDOUT - explicitly set it to off
```

Each value is a log level: `DEBUG`, `INFO`, `WARN` or `ERROR`.
`on` is the same as `INFO`, and `off` disables the log.
An empty value means `INFO`.

The same levels apply to the [`/v1/log/audit`]({{< relref "/concepts/server-api#audit-log" >}}) and [`/v1/log/error`]({{< relref "/concepts/server-api#error-log" >}}) API endpoints, which `kes log` reads: with `off`, they deliver no events.
See [Logging]({{< relref "/concepts/logging" >}}).

#### Policy Configuration

In the policy configuration section you define policies and identity-based access control rules.
The policy section can contain arbitrary many policy definitions. 
Each policy must have an unique name - e.g. `my-policy`. 
Let's take a look at an example policy:

```yaml {.copy}
policy:
  my-policy:
    allow:
    - /v1/key/create/my-key
    - /v1/key/generate/my-key
    - /v1/key/decrypt/my-key
    deny:
    - /v1/key/create/my-key-internal*
    - /v1/key/generate/my-key-internal*
    - /v1/key/decrypt/my-key-internal*
```

A policy explicitly allows API operations with its API allow and deny rules.
Each rule is either an exact API path or, when it ends with `*`, a prefix: the rule matches every path that starts with the text before the `*`.
A client request must match **at least one** allow and **no** deny rule.
Otherwise, the server rejects the request.

A KES server evaluates a policy as follows:

 1. Evaluate all deny rules.
    If any deny rule matches, reject the request with a `not authorized: insufficient permissions` error (HTTP 403).
 2. Evaluate all allow rules.
    If at least one allow rule matches, then KES accepts the request.
 3. If no allow rule matches, reject the request with a `not authorized: insufficient permissions` error.

It is not necessary to deny specific API operations.
Instead, only use deny rules for fine-grain access control.
The KES Server denies any API operation a policy does not explicitly allow.
Explicit deny rules take precedence over allow rules.

The policy `my-policy` discussed earlier grants access to the `/v1/key` API. 
In particular, the policy allows three operations: `create`, `generate` and `decrypt`. 
However, only the key `my-key` can be used. 
Therefore, the `my-policy` policy has the following semantics:

|         Request              |  Response  |                          Reason                            |
|:-----------------------------|:----------:|:-----------------------------------------------------------|
| `/v1/key/create/my-key`      |    allow   | Request path matches 1st policy path                       |
| `/v1/key/generate/my-key`    |    allow   | Request path matches 2nd policy path                       |
| `/v1/key/create/my-key2`     |    deny    | `my-key2` does not match `my-key`                          |
| `/v1/key/delete/my-key`      |    deny    | `delete` does not match `create`, `generate` nor `decrypt` |
| `/v1/policy/describe/my-policy` | deny   | `policy` does not match `key`                              |
| `/v0/key/create/my-key`      |    deny    | `v0` does not match `v1`                                   |

Specifying the exact request paths is quite inflexible.
Therefore, a rule that ends with `*` matches every path with that prefix.
Let's adjust the `my-policy` policy as following:

```yaml {.copy}
policy:
  my-policy:
    allow:
    - /v1/key/create/my-key*
    - /v1/key/generate/my-key*
    - /v1/key/decrypt/my-key*
    - /v1/key/delete/my-key
    deny:
    - /v1/key/decrypt/my-key-internal*
```

Now, the `my-policy` policy would have the following semantics:

|         Request                   |  Response  |                          Reason                             |
|:----------------------------------|:----------:|:------------------------------------------------------------|
| `/v1/key/create/my-key`           |    allow   | Request path matches 1st policy path                        |
| `/v1/key/generate/my-key`         |    allow   | Request path matches 2nd policy path                        |
| `/v1/key/create/my-key2`          |    allow   | Request path matches 1st policy path                        |
| `/v1/key/delete/my-key`           |    allow   | Request path matches 4th policy path                        |
| `/v1/key/delete/my-key2`          |    deny    | `delete/my-key2` does not match `delete/my-key` (No `*`)    |
| `/v1/key/decrypt/my-key-internal` |    deny    | `decrypt/my-key-internal` is explicitly denied              |

By using prefix rules the policy is quite flexible but still easy to read for humans.

For example:
 - `/v1/key/create/*`: Allow creating keys with arbitrary names.
 - `/v1/key/create/my-key*`: Allow creating keys whose names start with `my-key`.
 - `/v1/key/*`: Allow all key API operations (`create`, `generate`, `delete`, ...) for any key.

For example, in the updated policy example above, the deny rule `/v1/key/decrypt/my-key-internal*` denies decryption with the key `my-key-internal` and any key whose name starts with it.

{{< admonition type="warning" >}}
A `*` matches only at the end of a rule.
A rule with a `*` anywhere else, such as `/v1/key/*/my-key` or `/v1/key/*/*`, is refused: the server does not start, and a reload keeps the running configuration.
The error names the policy and the rule, for example:
`kesconf: policy 'my-app': rule '/v1/key/*/my-key-internal*': '*' is allowed only as the last character, where it matches any path that starts with the rule`.
To deny an operation on a key, write one rule per operation, as in the example above.
{{< /admonition >}}

For more details, see the comprehensive list at the [server APIs page]({{< relref "concepts/server-api" >}}).

##### Policies and Identities

Use the policy section to define which policy applies to which identity. 
An identity can be computed from the X.509 certificate as follows:

```sh {.copy}
kes identity of <path-to-certificate-file>
```

You can assign one or multiple identities to a policy in the policy section. 
You can specify an identity in two ways:

- insert the identity itself 
- specify an environment variable name
 
If you use an environment variable, the KES server inserts the value on startup.

```yaml {.copy}
policy:
  my-policy:
    allow:
    - /v1/key/create/my-key
    - /v1/key/generate/my-key
    - /v1/key/decrypt/my-key
    identities:
    - 3ecfcdf38fcbe141ae26a1030f81e96b753365a46760ae6b578698a97c59fd22
    - ${MY_APP_IDENTITY}
```

{{< admonition type="note" >}}
You must set all referenced environment variables before starting the server.
If a referenced variable is not set, the server does not start and reports, for example, `kesconf: referenced env. variable 'MY_APP_IDENTITY' in line '11' not found`.
{{< /admonition >}}


#### Key Configuration

The KES server creates each key listed in the `keys` section when it starts and when its configuration is reloaded.
A key that exists is left as it is.
If the key store cannot be reached, the server does not start.

{{< admonition type="caution" >}}
With several KES servers on one key store, each server creates a missing key with its own random value, and on some key stores, such as Vault, the last write wins.
Create a new key once, with [`kes key create`]({{< relref "/cli/kes-key/create" >}}) or by starting one server first, before the other servers start with it in `keys`.
{{< /admonition >}}

The section has the following form:

```yaml
keys:
  - name: "my-key"
  - name: "my-key-2"
```

The server rejects a config file that lists the same key name twice.

#### KMS Configuration

Use the KMS/key store configuration section to specify where the KES server stores and fetches master keys. 
This should be a KMS that provides a secure storage element or an encrypted key store. 
However, for testing and development, you can store master keys in-memory or on the filesystem.

The config file must specify a key store.
Without one, the KES server does not start and reports `kesconf: no keystore specified`.
Only the development server, `kes server --dev`, keeps keys in memory; it loses all keys when it stops.

For a persistent testing or development setup, specify a filesystem key store in the config file:

```yaml {.copy}
keystore:
  fs:
    path: ./keys # The key store directory. Keys will be created inside ./keys/
```

For production setups, use a secure key store backed by a KMS such as [Hashicorp Vault]({{< relref "/integrations/hashicorp-vault-keystore" >}}). 

## Sample Configuration File

{{< include "_includes/server-config.md" >}}