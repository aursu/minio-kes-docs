---
title: Filesystem Keystore
date: 2023-02-08
lastmod: :git
draft: false
tableOfContents: true
weight: 50
---

Use this page to setup a KES server that uses the filesystem as persistent key store.


```goat
                    +------------------------------------------+
+------------+      |  +------------+          +------------+  |
| KES Client +------+--+ KES Server +----------+ Filesystem |  |
+------------+      |  +------------+          +------------+  |
                    +------------------------------------------+
```

{{< admonition title="Testing Only" type="caution" >}}
A plain filesystem does not provide any protection for the stored keys. 

**Only use the procedures on this page for testing purposes.**
{{< /admonition >}}

{{< admonition title="Existing Key & Certificate" type="note" >}}
If you already have a TLS private key & certificate, such as from a WebPKI or internal Certificate Authority, you can use them instead. 
Remember to adjust the `tls` config section.
{{< /admonition >}}

## KES Server Setup

1. Generate KES Server Private Key & Certificate
   
   Generate a TLS private key and certificate for the KES server.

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
2. Generate Client Credentials

   The client application needs credentials to access the KES server. 
   The following command generates a new TLS private/public key pair:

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

3. Configure KES Server

   Create the KES server configuration file: `config.yml`.
   Ensure the identity in the `policy` section matches your `client.crt` identity.
   
   ```yaml {.copy}
   address: 0.0.0.0:7373 # Listen on all network interfaces on port 7373
   
   admin:
     identity: disabled  # We disable the admin identity since we don't need it in this guide 
      
   tls:
     key: private.key    # The KES server TLS private key
     cert: public.crt    # The KES server TLS certificate
      
   policy:
     my-app: 
       allow:
       - /v1/key/create/my-key*
       - /v1/key/generate/my-key*
       - /v1/key/decrypt/my-key*
       identities:
       - 5d257491ab5d349fd8184448b7810057da44677d1530f1b83c6f9835a9cd5a55 # Use the identity of your client.crt
      
   keystore:
     fs:
       path: ./keys # Choose a directory for the secret keys
   ```

4. Start KES Server
   
   ```sh  {.copy}
   kes server --config config.yml
   ```

   {{< admonition title="Linux Swap Protection" type="tip" >}}

   On Linux, the KES server calls [`mlockall`](https://man7.org/linux/man-pages/man2/mlock.2.html) at startup.
   This prevents the OS from writing in-memory data to disk (swapping).
   There is no flag for it: the call succeeds when the process runs as `root` or holds the `CAP_IPC_LOCK` capability.

   Use the following command to let KES lock its memory without running as `root`:

   ```sh {.copy}
   sudo setcap cap_ipc_lock=+ep $(readlink -f $(which kes))
   ```
   {{< /admonition >}}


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

   Perform any API operation that is allowed based on the assigned policy. 
   
   {{< admonition type="note" >}}
   The server certificate in this guide is self-signed, so the CLI cannot verify it.
   Pass `-k` (`--insecure`) to skip the verification.
   Without it, the CLI fails with `x509: certificate signed by unknown authority`.
   {{< /admonition >}}
   
   For example we can create a key:

   ```sh {.copy}
   kes key create my-key-1 -k
   ```
   
   Then, we can use that key to generate a new data encryption key:
   
   ```sh
   $ kes key dek my-key-1 -k
   {"plaintext":"iVf3PEP8aQ9uROaUuSnkDuLgc3jfdSeq1s7nzNlB0hk=","ciphertext":"rVwHU1O540L18hA9RYaBaNm1vJoJy90BuTno5fer/2JCv6faEa8o/aqHKSV2V6Ja6P8DIa8ykP+RsOnhpib8IjYzEg46jnrwatk0ng=="}
   ```

## References

- [**Server API Doc**]({{< relref "server-api" >}})
- [**Go SDK Doc**](https://pkg.go.dev/github.com/minio/kms-go/kes)