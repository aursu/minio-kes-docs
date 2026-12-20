---
title: Getting Started
date: 2023-02-08
lastmod: :git
draft: false
tableOfContents: true
weight: 1
---

This Quickstart shows you how to setup a local KES server for testing.
The server stores keys in a directory on the local filesystem.

{{< admonition title="Testing only" type="caution" >}}
A plain filesystem does not protect the stored keys.
It should only be used for testing purposes.
{{< /admonition >}}

```goat
                  +----------------------------------+
 .----------.     |    .----------.     .---------.  |
| KES Client +----+---+ KES Server +---+ Key Store | |
 '----------'     |    '----------'     '---------'  |
                  +----------------------------------+
```

## Quickstart

{{< admonition title="Development Mode" type="note" >}}
For a quick development test server, use

```sh {.copy}
kes server --dev
```

This starts a KES server on port `7373` of all network interfaces and stores keys in memory, so all keys are lost when it stops.
The server prints an API key for the admin identity; set it as `MINIO_KES_API_KEY` to use the CLI against this server.
{{< /admonition >}}

1. Install the KES binary

   You can install the KES binary by:
   - downloading a pre-compiled **Binary Release** (Linux)
   - pulling the **Docker** image
   - compiling from **Source** with your Go toolchain
   
   Select the tab below for the method you would like to use.

   {{< tabs "kes-binary-install" >}}
   
   {{< tab "Binary Releases" >}} 

   The [aursu/minio-kes releases](https://github.com/aursu/minio-kes/releases/latest) provide the following pre-compiled KES binary files.
   Download the binary for your system architecture.
   
   | **OS**         | **ARCH** | **Binary**                                                                                   |
   |----------------|----------|----------------------------------------------------------------------------------------------|
   | Linux          | amd64    | [linux-amd64](https://github.com/aursu/minio-kes/releases/latest/download/kes-linux-amd64)         |
   | Linux          | arm64    | [linux-arm64](https://github.com/aursu/minio-kes/releases/latest/download/kes-linux-arm64)         |

   - Optionally, verify the binary using [minisign](https://jedisct1.github.io/minisign/) by downloading the corresponding [`.minisig` signature file](https://github.com/aursu/minio-kes/releases/latest).
     Then run the following command, replacing `<ARCH>` with the value for your system:

     ```shell {.copy}
     minisign -Vm kes-linux-<ARCH> -P RWTvgOld+/06Lrk1N2l2Xl/dlFuXqfNFB94zvnrREww9vLNQix3OIt16
     ```

   - Mark the downloaded file as executable if necessary for your OS.

     For example, run `chmod +x <path/to/file>`.
   - Optionally, move the file to the desired run location or to a folder in your system's path or add the file's location to the system path.

     For example, if you put the binary in `$HOME/minio-binaries`, run the following:

     ```shell {.copy}
     export PATH=$PATH:$HOME/minio-binaries/
     ```


   {{< /tab >}}

   {{< tab "Docker" >}} 
   Pull the release with the following command:

   ```shell {.copy}
   docker pull ghcr.io/aursu/kes
   ``` 

   {{< /tab >}}

   {{< tab "Source" >}} 

   You can build the binary from the fork's sources with your Go toolchain (Go 1.26 or later):

   ```shell {.copy}
   git clone --branch fork https://github.com/aursu/minio-kes.git
   cd minio-kes
   go build -o kes ./cmd/kes
   ```

   {{< /tab >}}

   {{< /tabs >}}

   Confirm command availability by running the following command from your prompt or terminal:

   ```shell {.copy}
   kes --help
   ```

   You may need to adjust the command for your OS structure and PATH, such as with `./kes --help`.

2. Generate KES Server Private Key & Certificate

   Generate a TLS private key and certificate for the KES server.
   This key is used for domain name verification.

   A KES server is [secure-by-default](https://en.wikipedia.org/wiki/Secure_by_default) and can only be run with TLS.
   In this guide, we use self-signed certificates for simplicity.
   
   The following command generates a new TLS private key (`private.key`) and a self-signed X.509 certificate (`public.crt`) issued for the IP `127.0.0.1` and DNS name `localhost`: 
   
   ```sh
   $ kes identity new --ip "127.0.0.1" --key "private.key" --cert "public.crt" localhost

   Your API key:

      kes:v1:APhqSaZhEzzUduxtx9xkFnb4WcmpL0lswYCWHcBGaeSP

   This is the only time it is shown. Keep it secret and secure!

   Your Identity:

      e8d137dabeed3cb823264140fa793a0cd5bcf6b478b9d0ddc5a34f3d3b86e9b6

   The identity is not a secret. It can be shared. Any peer
   needs this identity in order to verify your API key.

   The generated TLS private key is stored at: private.key
   The generated TLS certificate is stored at: public.crt

   The identity can be computed again via:

       kes identity of kes:v1:APhqSaZhEzzUduxtx9xkFnb4WcmpL0lswYCWHcBGaeSP
       kes identity of public.crt
   ```

   The certificate is valid for 30 days (`720h`).
   Pass `--expiry`, for example `--expiry 8760h`, for a longer-lived test setup.
   
   {{< admonition title="Existing Key & Certificate" type="note" >}}
   If you already have a TLS private key & certificate, such as from a WebPKI or internal Certificate Authority, you can use them instead. 
   Remember to adjust the `tls` config section.
   {{< /admonition >}}
 
3. Generate Client Credentials

   The client application needs credentials to access the KES server.
   Generate an API key from the client's key and certificate to verify the client application to the KES server.

   The following command generates a new TLS private/public key pair for `MyApp`:

   ```sh
   $ kes identity new --key=client.key --cert=client.crt MyApp

   Your API key:

      kes:v1:AGRcgABYcIsLV4tGbF51iL8mq89vb2jsOsLZQ83t9H1I

   This is the only time it is shown. Keep it secret and secure!

   Your Identity:

      5d257491ab5d349fd8184448b7810057da44677d1530f1b83c6f9835a9cd5a55

   The identity is not a secret. It can be shared. Any peer
   needs this identity in order to verify your API key.

   The generated TLS private key is stored at: client.key
   The generated TLS certificate is stored at: client.crt

   The identity can be computed again via:

       kes identity of kes:v1:AGRcgABYcIsLV4tGbF51iL8mq89vb2jsOsLZQ83t9H1I
       kes identity of client.crt
   ```

   The identity `5d257491ab5d349fd8184448b7810057da44677d1530f1b83c6f9835a9cd5a55` is a unique fingerprint of the public key in `client.crt`.
   You can re-compute the fingerprint at anytime:

   ```sh
   $ kes identity of client.crt

   5d257491ab5d349fd8184448b7810057da44677d1530f1b83c6f9835a9cd5a55
   ```

4. Configure KES Server

   Create the KES server configuration file: `config.yml`.
   Ensure the identity in the `admin` section matches your `client.crt` identity.

   ```yaml {.copy}
   address: 0.0.0.0:7373 # Listen on all network interfaces on port 7373

   admin:
     identity: 5d257491ab5d349fd8184448b7810057da44677d1530f1b83c6f9835a9cd5a55 # The client.crt identity

   tls:
     key: private.key    # The KES server TLS private key
     cert: public.crt    # The KES server TLS certificate

   keystore:
     fs:
       path: ./keys      # Choose a directory for the secret keys
   ```

   The `keystore` section is required: without it, the server does not start.

5. Start KES Server

   Start the KES server instance:

   ```sh {.copy}
   kes server --config config.yml
   ```

## KES CLI Access

1. Set the KES server endpoint

   `MINIO_KES_SERVER` tells the KES CLI which KES server to access.

   ```sh {.copy}
   export MINIO_KES_SERVER=https://127.0.0.1:7373
   ```

2. Use Client Credentials

   These variables tell the KES CLI which credentials to use to access to a KES server.

   ```sh {.copy}
   export MINIO_KES_CERT_FILE=client.crt
   ```
   ```sh {.copy}
   export MINIO_KES_KEY_FILE=client.key
   ```

   The CLI also reads the older names `KES_SERVER`, `KES_CLIENT_CERT` and `KES_CLIENT_KEY`.
   See [Environment Variables]({{< relref "/concepts/environment-variables" >}}).

3. Perform Operations

   Now, we can perform any API operation.
   Since we are using the admin identity, we do not have to worry about policy permissions.

   {{< admonition type="note" >}}
   The server certificate in this guide is self-signed, so the CLI cannot verify it.
   Pass `-k` (`--insecure`) to skip the verification.
   Without it, the CLI fails with `x509: certificate signed by unknown authority`.
   {{< /admonition >}}

   ```sh {.copy}
   kes key create my-key-1 -k
   ```

   Then, we can use that key to generate a new data encryption key:

   ```sh
   $ kes key dek my-key-1 -k
   {"plaintext":"iVf3PEP8aQ9uROaUuSnkDuLgc3jfdSeq1s7nzNlB0hk=","ciphertext":"rVwHU1O540L18hA9RYaBaNm1vJoJy90BuTno5fer/2JCv6faEa8o/aqHKSV2V6Ja6P8DIa8ykP+RsOnhpib8IjYzEg46jnrwatk0ng=="}
   ```

## Upgrading KES

To upgrade KES, follow the getting started steps and replace the KES binary with the newer version on each KES server node.

{{< admonition type="important" >}}
Due to changes in how KES processes ciphertext, it is not possible to revert to an earlier version after upgrading to release `2024-02-29T08-12-28Z` or later.
MinIO recommends always testing in a lower environment such as staging or development prior to upgrading production.
{{< /admonition >}}

## References

- [**Server API Doc**]({{< relref "server-api" >}})
- [**Go SDK Doc**](https://pkg.go.dev/github.com/minio/kms-go/kes)
