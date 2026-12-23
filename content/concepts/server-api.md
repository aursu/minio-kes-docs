---
title: KES API
date: 2023-02-08
lastmod: :git
draft: false
tableOfContents: true
---

## API Overview

By default, KES requires a valid certificate for any API call.
Requests without a certificate fail with a TLS error.

You can disable the requirement for a valid certificate when calling some endpoints in the KES [configuration file]({{< relref "tutorials/configuration.md#api-configuration" >}}).

If any endpoint does not require a certificate, failed calls result in an HTTP error instead of a TLS error.

{{< admonition type="note" >}}
The sample requests call a KES server at `https://127.0.0.1:7373` with the client key and certificate `root.key` and `root.cert`.
Replace them with your server's address and your client's key and certificate.
For a server with a self-signed certificate, such as the one of [Getting Started]({{< relref "/tutorials/getting-started" >}}), add `--cacert` with the server's certificate.
{{< /admonition >}}


| [**API**](#version)                                     |                                                             |
|:--------------------------------------------------------|:------------------------------------------------------------|
| [`/version`](#version)                                  | Get version information.                                    |
| [`/v1/ready`](#ready)                                   | Return KES server readiness.                                |
| [`/v1/api`](#api)                                       | Get a list of supported API endpoints.                      |
| [`/v1/metrics`](#metrics)                               | Get server metrics in the Prometheus exposition format.     |
| [`/v1/status`](#status)                                 | Get server status information.                              |
| [**Key API**](#key-api)                                 |                                                             |
| [`/v1/key/create`](#create-key)                         | Create a new cryptographic key.                             |
| [`/v1/key/import`](#import-key)                         | Import a cryptographic key.                                 |
| [`/v1/key/describe`](#describe-key)                     | Fetch information about a cryptographic key.                |
| [`/v1/key/delete`](#delete-key)                         | Delete a cryptographic key.                                 |
| [`/v1/key/list`](#list-keys)                            | List cryptographic keys.                                    |
| [`/v1/key/generate`](#generate-key)                     | Generate a new plain/encrypted data encryption key pair.    |
| [`/v1/key/encrypt`](#encrypt-key)                       | Encrypt a (small) plaintext with a key.                     |
| [`/v1/key/decrypt`](#decrypt-key)                       | Decrypt a (small) ciphertext with a key.                    |
| [`/v1/key/hmac`](#hmac)                                 | Compute an HMAC of a message with a key.                    |
| [**Policy API**](#policy-api)                           |                                                             |
| [`/v1/policy/describe`](#describe-policy)               | Fetch information about a policy.                           |
| [`/v1/policy/read`](#read-policy)                       | Fetch a policy.                                             |
| [`/v1/policy/list`](#list-policy)                       | List policies.                                              |
| [**Identity API**](#identity-api)                       |                                                             |
| [`/v1/identity/describe`](#describe-identity)           |Fetch information about an identity.                        |
| [`/v1/identity/self/describe`](#self-describe-identity) | Fetch information about the identity issuing the request.   |
| [`/v1/identity/list`](#list-identity)                   | List identities.                                            |
| [**Log API**](#log-api)                                 |                                                             |
| [`/v1/log/audit`](#audit-log)                           | Subscribe to the audit log.                                 |
| [`/v1/log/error`](#error-log)                           | Subscribe to the error log.                                 |


### Version

| Method   | Path                        | Content-Type       |
|:--------:|:---------------------------:|:------------------:|
| `GET`    | `/version`                  | `application/json` |

Get the KES server version information.

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request GET \
    'https://127.0.0.1:7373/version'
```

#### Sample Response
```json
{
  "version": "2023-10-03T00-48-37Z",
  "commit": "9d1b5ad6dbdd963beabfbc91eb1ca0d330d5cd3d"
}
```

### Ready

| Method   | Path                        | Content-Type       |
|:--------:|:---------------------------:|:------------------:|
| `GET`    | `/v1/ready`                 | `application/json` |

The KES server readiness probe. 
Returns `200 OK` if KES is ready.

You can disable the requirement for a valid certificate when calling this endpoint in the KES [configuration file]({{< relref "tutorials/configuration.md#api-configuration" >}}).

#### Sample Request
```bash {.copy}
$ curl \
    -I \
    --key root.key \
    --cert root.cert \
    --request GET \
    'https://127.0.0.1:7373/v1/ready'
```

#### Sample Response
```
HTTP/1.1 200 OK
Date: Sat, 28 Oct 2023 16:29:49 GMT
Content-Length: 0
```

### API

| Method   | Path                        | Content-Type       |
|:--------:|:---------------------------:|:------------------:|
| `GET`    | `/v1/api`                   | `application/json` |

Get a list of API endpoints supported by the server.

You can disable the requirement for a valid certificate when calling this endpoint in the KES [configuration file]({{< relref "tutorials/configuration.md#api-configuration" >}}).

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request GET \
    'https://127.0.0.1:7373/v1/api'
```

#### Sample Response
```json
[
  {
    "method": "GET",
    "path": "/version",
    "max_body": 0,
    "timeout": 15
  },
  {
    "method": "GET",
    "path": "/v1/status",
    "max_body": 0,
    "timeout": 15
  },
  {
    "method": "GET",
    "path": "/v1/metrics",
    "max_body": 0,
    "timeout": 15
  },
  {
    "method": "GET",
    "path": "/v1/api",
    "max_body": 0,
    "timeout": 15
  },
  {
    "method": "PUT",
    "path": "/v1/key/create/",
    "max_body": 0,
    "timeout": 15
  },
  {
    "method": "PUT",
    "path": "/v1/key/import/",
    "max_body": 1048576,
    "timeout": 15
  },
  {
    "method": "DELETE",
    "path": "/v1/key/delete/",
    "max_body": 0,
    "timeout": 15
  },
  {
    "method": "PUT",
    "path": "/v1/key/generate/",
    "max_body": 1048576,
    "timeout": 15
  },
  {
    "method": "PUT",
    "path": "/v1/key/encrypt/",
    "max_body": 1048576,
    "timeout": 15
  },
  {
    "method": "PUT",
    "path": "/v1/key/decrypt/",
    "max_body": 1048576,
    "timeout": 15
  },
  {
    "method": "GET",
    "path": "/v1/key/list/",
    "max_body": 0,
    "timeout": 15
  },
  {
    "method": "GET",
    "path": "/v1/policy/describe/",
    "max_body": 0,
    "timeout": 15
  },
  {
    "method": "GET",
    "path": "/v1/policy/read/",
    "max_body": 0,
    "timeout": 15
  },
  {
    "method": "GET",
    "path": "/v1/policy/list/",
    "max_body": 0,
    "timeout": 15
  },
  {
    "method": "GET",
    "path": "/v1/identity/describe/",
    "max_body": 0,
    "timeout": 15
  },
  {
    "method": "GET",
    "path": "/v1/identity/self/describe",
    "max_body": 0,
    "timeout": 15
  },
  {
    "method": "GET",
    "path": "/v1/identity/list/",
    "max_body": 0,
    "timeout": 15
  },
  {
    "method": "GET",
    "path": "/v1/log/error",
    "max_body": 0,
    "timeout": 0
  },
  {
    "method": "GET",
    "path": "/v1/log/audit",
    "max_body": 0,
    "timeout": 0
  },
]
```

### Metrics

| Method   | Path                     |
|:--------:|:------------------------:|
| `GET`    | `/v1/metrics`            |

Get server metrics. 

For example, the total number of requests.
Metrics return in the [Prometheus exposition format](https://prometheus.io/docs/instrumenting/exposition_formats/).

You can disable the requirement for a valid certificate when calling this endpoint in the KES [configuration file]({{< relref "tutorials/configuration.md#api-configuration" >}}).

```sh
# TYPE kes_http_request_active gauge
kes_http_request_active 0

# TYPE kes_http_request_error counter
kes_http_request_error 0

# TYPE kes_http_request_failure counter
kes_http_request_failure 0

# TYPE kes_http_request_success counter
kes_http_request_success 0

# TYPE kes_http_response_time histogram
kes_http_response_time_bucket{le="0.01"} 0
kes_http_response_time_bucket{le="0.05"} 0
kes_http_response_time_bucket{le="0.1"} 0
kes_http_response_time_bucket{le="0.25"} 0
kes_http_response_time_bucket{le="0.5"} 0
kes_http_response_time_bucket{le="1"} 0
kes_http_response_time_bucket{le="1.5"} 0
kes_http_response_time_bucket{le="3"} 0
kes_http_response_time_bucket{le="5"} 0
kes_http_response_time_bucket{le="10"} 0
kes_http_response_time_bucket{le="+Inf"} 0
kes_http_response_time_sum 0
kes_http_response_time_count 0

# TYPE kes_log_audit_events counter
kes_log_audit_events 0

# TYPE kes_log_error_events counter
kes_log_error_events 0

# TYPE kes_system_mem_heap_objects gauge
kes_system_mem_heap_objects 0

# TYPE kes_system_mem_heap_used gauge
kes_system_mem_heap_used 0

# TYPE kes_system_mem_stack_used gauge
kes_system_mem_stack_used 0

# TYPE kes_system_num_cpu gauge
kes_system_num_cpu 0

# TYPE kes_system_num_cpu_used gauge
kes_system_num_cpu_used 0

# TYPE kes_system_num_threads gauge
kes_system_num_threads 0

# TYPE kes_system_up_time gauge
kes_system_up_time 0
```

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request GET \
    'https://127.0.0.1:7373/v1/metrics'
```

#### Sample Response

```bash
# HELP kes_http_request_active Number of active requests that are not finished, yet.
# TYPE kes_http_request_active gauge
kes_http_request_active 0
# HELP kes_http_request_error Number of request that failed due to some error. (HTTP 4xx status code)
# TYPE kes_http_request_error counter
kes_http_request_error 22462
# HELP kes_http_request_failure Number of request that failed due to some internal failure. (HTTP 5xx status code)
# TYPE kes_http_request_failure counter
kes_http_request_failure 0
# HELP kes_http_request_success Number of requests that have been served successfully.
# TYPE kes_http_request_success counter
kes_http_request_success 2.277925e+06
# HELP kes_http_response_time Histogram of request response times spawning from 10ms to 10s.
# TYPE kes_http_response_time histogram
kes_http_response_time_bucket{le="0.01"} 2.279745e+06
kes_http_response_time_bucket{le="0.05"} 2.291429e+06
kes_http_response_time_bucket{le="0.1"} 2.29555e+06
kes_http_response_time_bucket{le="0.25"} 2.299088e+06
kes_http_response_time_bucket{le="0.5"} 2.299715e+06
kes_http_response_time_bucket{le="1"} 2.300182e+06
kes_http_response_time_bucket{le="1.5"} 2.300256e+06
kes_http_response_time_bucket{le="3"} 2.300329e+06
kes_http_response_time_bucket{le="5"} 2.300364e+06
kes_http_response_time_bucket{le="10"} 2.300383e+06
kes_http_response_time_bucket{le="+Inf"} 2.300387e+06
kes_http_response_time_sum 3503.8908393496145
kes_http_response_time_count 2.300387e+06
# HELP kes_log_audit_events Number of audit log events written to the audit log targets.
# TYPE kes_log_audit_events counter
kes_log_audit_events 2.300387e+06
# HELP kes_log_error_events Number of error log events written to the error log targets.
# TYPE kes_log_error_events counter
kes_log_error_events 59
# HELP kes_system_up_time The time the server has been up and running in seconds.
# TYPE kes_system_up_time gauge
kes_system_up_time 837876.75
```

### Status

| Method   | Path                     | Content-Type       |
|:--------:|:------------------------:|:------------------:|
| `GET`    | `/v1/status`             | `application/json` |

Get the current status of the KES server. 
If the server is up, the request returns `200 OK` and a JSON document that describes status-related server information.
The information the response returns includes the following:

- Version
- Uptime (in seconds)
- OS and CPU architecture
- Current memory consumption
- Keystore status
- Keystore latency (in milliseconds)

You can disable the requirement for a valid certificate when calling this endpoint in the KES [configuration file]({{< relref "tutorials/configuration.md#api-configuration" >}}).

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request GET \
    'https://127.0.0.1:7373/v1/status'
```
#### Sample Response
```json
{
  "version": "2025-03-12T09-35-18Z.aursu.2",
  "os": "linux",
  "arch": "amd64",
  "uptime": 3, // in seconds
  "num_cpu": 16,
  "num_cpu_used": 16,
  "mem_heap_used": 4303712,
  "mem_stack_used": 1212416,
  "keystore_latency": 1 // in milliseconds
}
```

## Key API

### Create Key

| Method   | Path                        | Content-Type       |
|:--------:|:---------------------------:|:------------------:|
| `PUT`    | `/v1/key/create/<name>`     | `application/json` |

Create a new cryptographic key.


#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request PUT \
    'https://127.0.0.1:7373/v1/key/create/my-key'
```

### Import Key

| Method   | Path                        | Content-Type       |
|:--------:|:---------------------------:|:------------------:|
| `PUT`    | `/v1/key/import/<name>`     | `application/json` |

Import a cryptographic key into the KES server.

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request PUT \
    --data '{"key":"uNta318uv2GvEmMs5U4HiIWE/GtrpADR0cYZg+nhrkI=","cipher":"AES256"}' \
    'https://127.0.0.1:7373/v1/key/import/my-key'
```

The request body has the base64-encoded 256-bit key in `key` and its algorithm in `cipher`: `AES256` or `ChaCha20`.
Without `cipher`, the server answers `406` with `algorithm '' is not supported`.

### Describe Key

| Method   | Path                        | Content-Type       |
|:--------:|:---------------------------:|:------------------:|
| `GET`    | `/v1/key/describe/<name>`   | `application/json` |

Fetch information about a cryptographic key: its algorithm, and who created it and when.

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request GET \
    'https://127.0.0.1:7373/v1/key/describe/my-key'
```

#### Sample Response
```json
{
  "name": "my-key",
  "algorithm": "AES256",
  "created_at": "2026-12-20T11:30:07.697868504Z",
  "created_by": "c3d53b32904119bf02b7c41a2839b802a2e6896f3c400658d5623f9381d9e62a"
}
```

### Delete Key

| Method   | Path                        | Content-Type       |
|:--------:|:---------------------------:|:------------------:|
| `DELETE` | `/v1/key/delete/<name>`     | `application/json` |

Delete a cryptographic key.

**Warning:** This is a dangerous operation. 
You cannot decrypt any data encrypted by a key after deleting the key.
This operation may cause data loss.

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request DELETE \
    'https://127.0.0.1:7373/v1/key/delete/my-key'
```

### List Keys

| Method   | Path                        | Content-Type      |
|:--------:|:---------------------------:|:-----------------:|
| `GET`    | `/v1/key/list/<prefix>`    | `application/json` |

List all key names. Specify an optional prefix to list only key names starting with that prefix.

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request GET \
    'https://127.0.0.1:7373/v1/key/list/my-key'
```

#### Sample Response
```json
{
  "names": [ "my-key", "my-key-2" ]
}
```

The response has `continue_at` with the name to continue from when the server returns only part of the list.

### Generate Key

| Method   | Path                        | Content-Type       |
|:--------:|:---------------------------:|:------------------:|
| `PUT`    | `/v1/key/generate/<name>`   | `application/json` |

Generate a new data encryption key (DEK). 

The DEK is a *plaintext-ciphertext* pair.
The *plaintext* is a randomly generated key that can be used for cryptographic operations, such as encrypting data.
The *ciphertext* is the plaintext encrypted with the key `<name>` at the KES server.
Since this key never leaves the KES server, only the KES server can decrypt the generated *ciphertext*.

An application should use the plaintext DEK for a cryptographic operation.
The application should remember both the ciphertext DEK and which key `<name>` was used. 

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request PUT \
    --data '{}' \
    'https://127.0.0.1:7373/v1/key/generate/my-key'
```

#### Sample Response
```json
{
  "plaintext": "TIDXCHZxPr84r7ktggCCW7otoz5T4zsRENi4THCjXPo=",
  "ciphertext": "eyJhZWFkIjoiQUVTLTI1Ni1HQ00iLCJpdiI6ImJWbHRZVDdpUEtxUjNFYWpvaHp3cmc9PSIsIm5vbmNlIjoiSWxqaHBNcWViUUF5d1MxbyIsImJ5dGVzIjoiYlpNL1liU0E4ZSswVnFSUDhaR2UvdDJHQThrbzRBeXcwNGZBam1KWkIxKzk2OTg4VXYwcFJmRjEvS3poM1hGeCJ9"
}
```

### Encrypt Key

| Method   | Path                        | Content-Type       |
|:--------:|:---------------------------:|:------------------:|
| `PUT`    | `/v1/key/encrypt/<name>`    | `application/json` |

Encrypts a small plaintext with the cryptographic key.
The request body has the base64-encoded plaintext; the request must not exceed 1 MB.
Use the **Encrypt Key** endpoint for wrapping small data, such as another cryptographic key.

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request PUT \
    --data '{"plaintext":"SGVsbG8gV29ybGQhCg=="}' \
    'https://127.0.0.1:7373/v1/key/encrypt/my-key'
```

#### Sample Response
```json
{
  "ciphertext": "J82DPIGdQOL6Cw0Csd1i++e8kULhdjBT8TXSwI6wJeh80ZPqJSaGKD51YYEnex7Bow9nEu4KAaAt"
}
```

### Decrypt Key

| Method   | Path                        | Content-Type
|:--------:|:---------------------------:|:------------------:|
| `PUT`    | `/v1/key/decrypt/<name>`    | `application/json` |

Decrypts a ciphertext with the cryptographic key. 
Returns the corresponding plaintext if and only if the ciphertext is authentic and has been produced by the named key.

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request PUT \
    --data '{"ciphertext":"eyJhZWFkIjoiQUVTLTI1Ni1HQ00iLCJpdiI6ImJWbHRZVDdpUEtxUjNFYWpvaHp3cmc9PSIsIm5vbmNlIjoiSWxqaHBNcWViUUF5d1MxbyIsImJ5dGVzIjoiYlpNL1liU0E4ZSswVnFSUDhaR2UvdDJHQThrbzRBeXcwNGZBam1KWkIxKzk2OTg4VXYwcFJmRjEvS3poM1hGeCJ9"}' \
    'https://127.0.0.1:7373/v1/key/decrypt/my-key'
```

#### Sample Response
```json
{
  "plaintext": "TIDXCHZxPr84r7ktggCCW7otoz5T4zsRENi4THCjXPo="
}
```

### HMAC


| Method   | Path                  | Content-Type       |
|:--------:|:---------------------:|:------------------:|
| `PUT`    | `/v1/key/hmac/<name>` | `application/json` |

Compute a message authentication code (MAC) of the message passed in the request with the key `<name>`.
The request body has the base64-encoded message.
Use this to verify that messages are authentic or to generate the same pseudo-random secret on startup.

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request PUT \
    --data '{"message":"RGF0YSB0byB1c2UgdG8gZ2VuZXJhdGUgdGhlIEhNQUMgc2VjcmV0"}' \
    'https://127.0.0.1:7373/v1/key/hmac/my-key'
```

#### Sample Response
```json
{
  "hmac": "8luKy3gAXFT1Yg4wQNAH2ZJPCaxieAMX27sDuI3rePY="
}
```

## Policy API

### Describe Policy

| Method   | Path                            | Content-Type       |
|:--------:|:-------------------------------:|:------------------:|
| `GET`    | `/v1/policy/describe/<policy>`  | `application/json` |

Describes a policy by returning its metadata.
For example, retrieves who created the policy and when did they create it.

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request GET \
    'https://127.0.0.1:7373/v1/policy/describe/my-policy'
```

#### Sample Response
```json
{
   "name": "my-policy",
   "created_at": "2020-03-24T12:37:33Z",
   "created_by": "2ed3c8c81376106d14a3374e901aa1ec59a978db3133c9619ba526ce6754d2e6"
}
```

### Read Policy

| Method   | Path                        | Content-Type       |
|:--------:|:---------------------------:|:------------------:|
| `GET`    | `/v1/policy/read/<policy>`  | `application/json` |

Get a policy from the KES server.

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request GET \
    'https://127.0.0.1:7373/v1/policy/read/my-policy'
```

#### Sample Response
```json
{
  "name": "my-policy",
  "allow": {
    "/v1/key/generate/my-key": {},
    "/v1/key/decrypt/my-key": {}
  },
  "deny": {
    "/v1/key/decrypt/my-key-internal*": {}
  },
  "created_at": "2026-12-20T11:30:03.44808624Z",
  "created_by": "c3d53b32904119bf02b7c41a2839b802a2e6896f3c400658d5623f9381d9e62a"
}
```

### List Policy

| Method   | Path                        | Content-Type       |
|:--------:|:---------------------------:|:------------------:|
| `GET`    | `/v1/policy/list/<prefix>`  | `application/json` |

List all policy names. Specify an optional prefix to list only policy names starting with that prefix.

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request GET \
    'https://127.0.0.1:7373/v1/policy/list/my-policy'
```

#### Sample Response
```json
{
  "names": ["my-policy", "my-policy-2"],
  "continue_at": ""
}
```

## Identity API

### Describe Identity

| Method   | Path                               | Content-Type       |
|:--------:|:----------------------------------:|:------------------:|
| `GET`    | `/v1/identity/describe/<identity>` | `application/json` |

Describes an identity by returning its metadata.
For example, use this endpoint to determine the currently assigned policy or whether it is an admin identity.

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request GET \
    'https://127.0.0.1:7373/v1/identity/describe/650a2580943a87172933b7a8d26fa1dfdd0447762f26397f30c1b8bf8c78b913'
```

#### Sample Response
```json
{
   "policy": "minio",
   "created_at": "2020-03-24T12:37:33Z",
   "created_by": "2ed3c8c81376106d14a3374e901aa1ec59a978db3133c9619ba526ce6754d2e6"
}
```

`admin` is in the response only for the admin identity, as `true`.

### Self Describe Identity

| Method   | Path                         | Content-Type       |
|:--------:|:----------------------------:|:------------------:|
| `GET`    | `/v1/identity/self/describe` | `application/json` |

Describes the identity issuing the request. 
It infers the identity from the TLS client certificate used to authenticate. 
It returns the identity and policy information for the client identity.

The self-describe API endpoint does not require any special permissions.
Any client can query its own identity and policy information.

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request GET \
    'https://127.0.0.1:7373/v1/identity/self/describe'
```

#### Sample Response
For the admin identity:

```json
{
  "identity": "c9d0de85483ca4e6ed0f15e6441d6e88f75902eee5c8558e2eff075e1bf647f6",
  "admin": true,
  "created_at": "2026-12-23T17:00:14.377587045Z"
}
```

For an identity with a policy, `policy` is the name of the policy, and `allow` and `deny` are its rules:

```json
{
  "identity": "c8d3be38bca5ce786eb01c86048e9f63115527f7074e25154db43d5218891e1b",
  "created_at": "2026-12-23T17:00:14.377587045Z",
  "created_by": "c9d0de85483ca4e6ed0f15e6441d6e88f75902eee5c8558e2eff075e1bf647f6",
  "policy": "my-app",
  "allow": {
    "/v1/key/create/my-app*": {},
    "/v1/key/decrypt/my-app*": {},
    "/v1/key/generate/my-app*": {}
  },
  "deny": {
    "/v1/key/generate/my-app-internal*": {}
  }
}
```

### List Identity

| Method   | Path                          | Content-Type       |
|:--------:|:-----------------------------:|:------------------:|
| `GET`    | `/v1/identity/list/<prefix>`  | `application/json` |

List all identities. Specify an optional prefix to list only identities starting with that prefix.

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request GET \
    'https://127.0.0.1:7373/v1/identity/list/'
```

#### Sample Response
```json
{
  "identities": [ 
    "413c35cb06a9e1aa142ccebf829c96cbfd16162131a92f5ec8c9006f6fc5c9dc",
    "1d7562ffd775ed4da949e4b08fe1085fba4991cadba4a96142a578c30106ba23"
  ],
  "continue_at": ""
}
```

## Log API

### Audit Log

| Method   | Path                         | Content-Type           |
|:--------:|:----------------------------:|:----------------------:|
| `GET`    | `/v1/log/audit`              | `application/x-ndjson` |

Connect to the KES server audit log such that all new audit events stream to the client.
The server writes an audit event for each key created, imported or deleted, at the level set in `log.audit`; with `off`, the stream stays empty.
`response.time` is the response time in nanoseconds.
A client that falls 1024 events behind, or whose connection does not take an event within 10 seconds, is disconnected (see [Logging]({{< relref "logging.md" >}})).

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request GET \
    'https://127.0.0.1:7373/v1/log/audit'
```

#### Sample Response
```json
{"time":"2026-12-23T17:00:17.392284288Z","request":{"ip":"127.0.0.1","path":"/v1/key/create/my-app-key","identity":"c8d3be38bca5ce786eb01c86048e9f63115527f7074e25154db43d5218891e1b"},"response":{"code":200,"time":2271591}}
{"time":"2026-12-23T17:00:17.398614583Z","request":{"ip":"127.0.0.1","path":"/v1/key/delete/my-app-key","identity":"c9d0de85483ca4e6ed0f15e6441d6e88f75902eee5c8558e2eff075e1bf647f6"},"response":{"code":200,"time":43703}}
```

### Error Log

| Method   | Path                         | Content-Type           |
|:--------:|:----------------------------:|:----------------------:|
| `GET`    | `/v1/log/error`              | `application/x-ndjson` |


Connect to the KES server error log such that all new error events stream to the client.
The stream delivers the events at the level set in `log.error`; with `off`, it stays empty.
Each event is the line the server writes to `STDERR`.
A client that falls 1024 events behind, or whose connection does not take an event within 10 seconds, is disconnected (see [Logging]({{< relref "logging.md" >}})).

#### Sample Request
```bash {.copy}
$ curl \
    --key root.key \
    --cert root.cert \
    --request GET \
    'https://127.0.0.1:7373/v1/log/error'
```

#### Sample Response
```json
{"message":"time=2026-12-23T17:00:17.407Z level=ERROR msg=\"open /tmp/keys/my-key: not a directory\" req.method=POST req.path=/v1/key/create/my-key req.ip=127.0.0.1 req.identity=c9d0de85483ca4e6ed0f15e6441d6e88f75902eee5c8558e2eff075e1bf647f6"}
```
</details>
