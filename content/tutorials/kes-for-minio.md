---
title: KES on a MinIO Deployment
date: 2023-02-08
lastmod: :git
draft: false
tableOfContents: true
weight: 20
---

This tutorial shows how to setup a KES server and then configure a [MinIO deployment](https://aursu.github.io/minio/index.html) as a KES client for object encryption.

```goat
+--------------------------------+ 
|  .---------.     .----------.  |    .-------.
| |   MinIO   +---+ KES Server +-+---+   KMS   |
|  '---------'     '----------'  |    '-------'
+--------------------------------+
```

{{< admonition title="For testing only" type="note" >}}
This tutorial focuses on a simple KES server setup. 
We use the local filesystem as key store and omit the KMS integration. 

For production use, choose any supported KMS implementation that meets your requirements.
{{< /admonition >}}

## KES Server Setup

1. Generate KES Server Private Key & Certificate

   Generate a TLS private key and certificate for the KES server.
   This key is used for domain name verification for the server address.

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

2. Generate MinIO Credentials

   MinIO needs credentials to access the KES server. 
   The following command generates a TLS private key and certificate for MinIO and prints their identity:
   
   ```sh
   $ kes identity new --key=client.key --cert=client.crt MinIO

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
   Use this identity in the KES policy for MinIO.

   You can re-compute the identity from the same certificate at any time:

   ```sh
   $ kes identity of client.crt

   5d257491ab5d349fd8184448b7810057da44677d1530f1b83c6f9835a9cd5a55
   ```

3. Configure KES Server
   
   This procedure provides a baseline set of steps that may require significant alteration to fit your goals.
   For detailed instructions on configuring the KES Server for a specific Key Management System provider, see the integration page for [supported targets]({{< relref "_index.md#supported-kms-targets" >}}).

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
       - /v1/key/create/minio-*
       - /v1/key/generate/minio-*
       - /v1/key/decrypt/minio-*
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

## MinIO Server Setup

The environment variables defined in steps 2-6 below can be defined as part of the MinIO Server [environment variable file](https://aursu.github.io/minio/operations/deployments/baremetal-deploy-minio-on-redhat-linux.html#create-the-minio-environment-file).

1. Install MinIO

   You can either download a [static binary](https://aursu.github.io/downloads/) or follow the [MinIO Quickstart Guide](https://aursu.github.io/minio/operations/deployments/baremetal-deploy-minio-server.html).

   For more detailed instructions on setting up a MinIO Server on other topologies, such as with multiple drives or multiple nodes, see the [installation documentation](https://aursu.github.io/minio/operations/deployments/baremetal-deploy-minio-on-ubuntu-linux.html).

2. Set `MINIO_KMS_KES_ENDPOINT`

   This environment variable tells MinIO which KES server to access:
   
   ```sh {.copy}
   export MINIO_KMS_KES_ENDPOINT=https://127.0.0.1:7373
   ```

3. Set MinIO Client Credentials

   These environment variables set the access credentials MinIO uses to access the KES server:
   
   ```sh {.copy}
   export MINIO_KMS_KES_CERT_FILE=client.crt
   ```
   
   ```sh {.copy}
   export MINIO_KMS_KES_KEY_FILE=client.key
   ```

4. Set MinIO Default Key

   This environment variable sets the default key for MinIO to use if its S3 client does not specify an encryption key.

   ```sh {.copy}
   export MINIO_KMS_KES_KEY_NAME=minio-default-key
   ```
   
   {{< admonition type="note" >}}
   MinIO creates this key automatically if it does not exist.
   {{< /admonition >}}

5. Trust the KES Server Certificate
 
   *This step is optional if the KES server uses a certificate issued by a trusted Certificate Authority.*

   When using self-signed certificates, MinIO cannot verify the KES server certificate.
   This environment variable establishes the trust relationship manually. 
   
   ```sh {.copy}
   export MINIO_KMS_KES_CAPATH=public.crt
   ```
   
   In this case, `public.crt` is the public certificate of the KES server.  

6. Set the MinIO root credentials:

   ```sh {.copy}
   export MINIO_ROOT_USER=minio
   export MINIO_ROOT_PASSWORD=minio123
   ```

7. Start the MinIO Server
   
   {{< admonition type="important" >}}
   The KES server **must** be running *before* you start the MinIO Server.
   The MinIO Server requires access to the KES server as part of the start-up process.
   {{< /admonition >}}    

   ```sh {.copy}
   minio server /data
   ```

## Encrypt Bucket

Enable server-side encryption on a specific bucket using the [`PutBucketEncryption`](https://docs.aws.amazon.com/AmazonS3/latest/API/API_PutBucketEncryption.html) S3 API.
This can be done with the [MinIO Client](https://aursu.github.io/minio/reference/minio-mc.html).

1. Create Key

   For a full reference, see the [`mc admin kms key` documentation](https://aursu.github.io/minio/reference/minio-mc-admin/mc-admin-kms-key.html).

   ```sh {.copy}
   mc admin kms key create <alias> minio-key-name
   ```

   Replace `minio-key-name` with the name to use for your key.

2. Configure Bucket

   Add a server-side encryption configuration to your bucket with [`mc encrypt set`](https://aursu.github.io/minio/reference/minio-mc/mc-encrypt-set.html). 
   
   For example:

   ```sh {.copy}
   mc encrypt set sse-kms minio-key-name <alias>/my-bucket
   ```
   
   Replace `minio-key-name` with the name of the key you created in the previous step.

## References

- [MinIO Encryption](https://aursu.github.io/minio/operations/server-side-encryption.html)
- [Server API Doc]({{< relref "server-api" >}})
- [Go SDK Doc](https://pkg.go.dev/github.com/minio/kms-go/kes)