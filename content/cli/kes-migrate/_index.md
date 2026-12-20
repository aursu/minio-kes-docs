---
title: kes migrate
date: 2023-03-03
lastmod: :git
draft: false
tableOfContents: true
---

## Overview

The `kes migrate` command supports migrating master keys from one KMS instance to another KMS instance. 
For example, you can use the command to migrate a Hashicorp Vault instance to another Hashicorp Vault instance. 
Or, `kes migrate` can migrate a Hashicorp Vault instance to or from an AWS Secrets Manager KMS. 

The KMS instances do not need to be of the same type or provider.

The `migrate` command **must** have direct access to **both** KMS instances at the same time. 

## Syntax

```sh
kes migrate         \
    --from <path>   \
    --to <path>     \
    [--force, -f]   \
    [--merge]       \
    [<pattern>]
```

To migrate keys to a MinIO KMS server instead of another KES configuration:

```sh
kes migrate                       \
    --from <path>                 \
    --server, -s <HOST[:PORT]>    \
    --enclave, -e <enclave>       \
    --api-key, -a <key>           \
    [--insecure, -k]              \
    [--force, -f]                 \
    [--merge]                     \
    [<pattern>]
```

## Parameters

### `--from`

**Required**

Specify the path to the KES config file for the old KMS (the source) you are moving keys from.

### `--to`

**Required**, unless `--server` is given

Specify the path to the KES config file for the new KMS (the target) you are moving keys to.

### `--server, -s`

_Optional_

The MinIO KMS server to migrate the keys to, instead of `--to`.
Defaults to the value of the `MINIO_KMS_SERVER` environment variable.
Requires `--enclave` and `--api-key`.

### `--enclave, -e`

_Optional_

The MinIO KMS enclave to migrate the keys to.
Defaults to the value of the `MINIO_KMS_ENCLAVE` environment variable.

### `--api-key, -a`

_Optional_

The API key to authenticate to the MinIO KMS server.
Defaults to the value of the `MINIO_KMS_API_KEY` environment variable.

### `--insecure, -k`

_Optional_

Skip the verification of the MinIO KMS server's certificate.
Not allowed with `--to`.

### `--force, -f`

_Optional_

Migrate keys to the new KMS even if a key with the same name exists.
Not allowed with `--merge`.
The migration process overwrites existing keys on the target server with the keys from the source server when you pass this flag. 

### `--merge`

_Optional_

Preserves keys that exist on the target server and only migrates keys from the old server with names that do not exist on the target server.

### `<pattern>`

_Optional_

A pattern with wildcards (`*`, `?`) that the names of the keys to migrate must match.
Quote it, so that the shell does not expand it.

## Examples

### Migrate All Master Keys

```sh {.copy}
kes migrate --from vault-config.yml --to aws-config.yml
```

### Migrate Some Master Keys

To migrate a subset of all master keys, specify a pattern.
Only master keys that match the pattern migrate.

```sh {.copy}
kes migrate --from <source.yml> --to <target.yml> '<pattern>'
```

For example:

```sh {.copy}
kes migrate --from source.yml --to target.yml 'my-key*'
```

### Migrate a Single Key

To migrate a single master key, specify the key name.

```sh {.copy}
kes migrate --from <source.yml> --to <target.yml> <key-name>
```

For example: 

```sh {.copy}
kes migrate --from source.yml --to target.yml my-master-key
```