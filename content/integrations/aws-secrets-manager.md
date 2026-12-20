---
title: AWS Secrets Manager
date: 2023-02-08
lastmod: :git
draft: false
tableOfContents: true
---
[AWS Secrets Manager](https://aws.amazon.com/secrets-manager/) works as a key-value store for secrets like passwords, access tokens, and cryptographic keys. 
AWS encrypts these secrets with the [AWS Key Management Service](https://aws.amazon.com/kms/) (AWS-KMS).

This tutorial shows how to setup a KES server that uses AWS Secrets Manager as a persistent key store protected by AWS-KMS:

```goat
                    +---------------------------------------------+
 .----------.       |   .----------.      .-------------------.   |
| KES Client +------+--+ KES Server +----+ AWS Secrets-Manager |  |
 '----------'       |   '----------'      '---------+---------'   | 
                    +-------------------------------+-------------+
                                                    |
                                               .----+----.
                                              |  AWS-KMS  |
                                               '---------'
``` 

## AWS Secrets Manager

{{< admonition title="Prerequisite" type="note">}}
You need an [AWS access key and AWS secret key pair](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction_identity-management.html)  with sufficient [IAM policy](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html) permissions to create, retrieve, and delete secrets with AWS Secrets Manager.
{{< /admonition >}}

1. Create AWS Access/Secret Key Pair

   - Go to the [AWS console](https://console.aws.amazon.com/iam/home#/users)
   - Create a new user

     For details on adding a new AWS user, see the [AWS docs](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_users_create.html).
   - Use the `Programmatic access` type to create a new access key / secret key pair

2. Attach an AWS Policy

   Attach a policy or policies to the new user that grant access to the AWS Secrets Manager and the AWS-KMS.

   Your AWS IAM user needs to have to following permissions:

   ```json {.copy}
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Sid": "Stmt1578498399136",
         "Action": [
           "secretsmanager:CreateSecret",
           "secretsmanager:DeleteSecret",
           "secretsmanager:GetSecretValue",
           "secretsmanager:ListSecrets"
         ],
         "Effect": "Allow",
         "Resource": "*"
       },
       {
         "Sid": "Stmt1578498562539",
         "Action": [
           "kms:Decrypt",
           "kms:DescribeKey",
           "kms:Encrypt"
         ],
         "Effect": "Allow",
         "Resource": "*"
       }
     ]
   }
   ```
   
   {{< admonition type="tip" >}}
   This example policy grants access to all KMS and SecretsManager resources.
   You can restrict access by specifying an [AWS ARN](https://docs.aws.amazon.com/general/latest/gr/aws-arns-and-namespaces.html) as `Resource` instead of `*`.
   {{< /admonition >}}

   {{< admonition type="note" >}}
   AWS has predefined policies (`SecretsManagerReadWrite` and ` AWSKeyManagementServicePowerUser`).
   However, these grant more permissions than needed. 
   {{< /admonition >}}

## KES Server Setup

1. Generate KES Server Private Key & Certificate

   First, we need to generate a TLS private key and certificate for our KES server.
   A KES server is secure by default and can only be run with TLS.
   Here we use self-signed certificates for simplicity.

   The following command generates a new TLS private/public key pair and a certificate for the IP address `127.0.0.1` with the DNS name of `localhost`:

   ```sh
   $ kes identity new --ip "127.0.0.1" --key private.key --cert public.crt localhost
   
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
   
   {{< admonition type="tip" >}}
   If you already have a TLS private key & certificate, such as from WebPKI or an internal CA, you can use them instead. 
   Remember to adjust the `tls` config section later on.
   {{< /admonition >}}
 
2. Generate Client Credentials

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
   
   {{< admonition type="note" >}}

   The `Identity` is a unique fingerprint of the public key in `client.crt` that you can re-compute at any time:

   ```sh
   $ kes identity of client.crt
   
   5d257491ab5d349fd8184448b7810057da44677d1530f1b83c6f9835a9cd5a55
   ```
   {{< /admonition >}}

3. Configure KES Server

   Create the KES server [configuration file]({{< relref "/tutorials/configuration.md#config-file" >}}): `config.yml`.
   The identity in the policy section **must** match the `client.crt` identity.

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
        aws:
          secretsmanager:
            endpoint: secretsmanager.us-east-2.amazonaws.com  # Use the SecretsManager in your region.
            region:   us-east-2                               # Use your region
            kmskey:   ""                                      # Your AWS-KMS master key (CMK) - optional.
            credentials:
              accesskey: "" # Your AWS Access Key
              secretkey: "" # Your AWS Secret Key
   ```

4. Start KES Server

   ```
   $ kes server --config config.yml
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

1. Set the `MINIO_KES_SERVER` Endpoint

   This environment variable tells the KES CLI which server it should talk to.

   ```sh {.copy}
   export MINIO_KES_SERVER=https://127.0.0.1:7373
   ```

2. Use Client Credentials

   The following environment variables set the access credentials the KES CLI uses to talk to a KES server.

   ```sh {.copy}
   export MINIO_KES_CERT_FILE=client.crt
   ```
   ```sh {.copy}
   export MINIO_KES_KEY_FILE=client.key
   ```

3. Test access

   Perform any API operation that is allowed based on the policy we assigned above. 
   
   For example, to create a key:
   ```sh {.copy}
   kes key create my-key-1 -k
   ```

   `-k` (`--insecure`) skips the verification of the self-signed server certificate.
   
   Use the key to generate a new data encryption key:

   ```sh
   $ kes key dek my-key-1 -k
   {"plaintext":"iVf3PEP8aQ9uROaUuSnkDuLgc3jfdSeq1s7nzNlB0hk=","ciphertext":"rVwHU1O540L18hA9RYaBaNm1vJoJy90BuTno5fer/2JCv6faEa8o/aqHKSV2V6Ja6P8DIa8ykP+RsOnhpib8IjYzEg46jnrwatk0ng=="}
   ```

## Using KES with a MinIO Server

MinIO Server requires KES to enable server-side data encryption.

See the [KES for MinIO instruction guide]({{< relref "/tutorials/kes-for-minio.md" >}}) for additional steps needed to use your new KES Server with a MinIO Server.


## Configuration References

The following section describes the Key Encryption Service (KES) configuration settings to use AWS Secrets Manager and AWS Key Management System as the root KMS to store external keys, such as the keys used for Server-Side Encryption on a MinIO Server.

{{< admonition title="MinIO Server Requires Expanded Permissions" type="important" >}}
Starting with [MinIO Server RELEASE.2023-02-17T17-52-43Z](https://github.com/aursu/minio/releases/tag/RELEASE.2023-02-17T17-52-43Z), MinIO requires expanded KES permissions for functionality. 
The example configuration in this section contains all required permissions.
{{< /admonition >}}


{{< tabs "aws-config" >}}
{{< tab "YAML Overview" >}}
Fields with `${<STRING>}` use the environment variable matching the `<STRING>` value. 
You can use this functionality to set credentials without writing them to the configuration file.

The YAML assumes a minimal set of permissions for the MinIO deployment accessing KES. 
As an alternative, you can omit the `policy.minio-server` section and instead set the `${MINIO_IDENTITY}` hash as the `admin.identity`.
The admin identity can perform every API operation, so this grants MinIO more than it needs.

Required fields left empty (`""`) stop the server at startup: fill them in for your setup.

```yaml {.copy}
address: 0.0.0.0:7373
admin:
  identity: ${ADMIN_IDENTITY}

tls:
  key: kes-server.key
  cert: kes-server.cert

api:
  /v1/ready:
    skip_auth: false
    timeout:   15s

policy:
  minio-server:
    allow:
    - /v1/key/create/*
    - /v1/key/generate/*
    - /v1/key/decrypt/*
    - /v1/key/list/*
    - /v1/status
    - /v1/metrics
    - /v1/log/audit
    - /v1/log/error
    identities:
    - ${MINIO_IDENTITY}

  my-app:
    allow:
    - /v1/key/create/my-app*
    - /v1/key/generate/my-app*
    - /v1/key/decrypt/my-app*
    deny:
    - /v1/key/generate/my-app-internal*
    - /v1/key/decrypt/my-app-internal*
    identities:
    - df7281ca3fed4ef7d06297eb7cb9d590a4edc863b4425f4762bb2afaebfd3258
    - c0ecd5962eaf937422268b80a93dde4786dc9783fb2480ddea0f3e5fe471a731

cache:
  expiry:
    any: 5m0s
    unused: 20s
    offline: 0s

log:

  # Level of error events logged to STDERR: DEBUG, INFO, WARN, ERROR,
  # "on" (same as INFO) or "off". Default is INFO.
  error: on

  # Level of audit events logged to STDOUT, with the same values.
  # Default is INFO.
  audit: off

keystore:
  aws:
    # See: https://aws.amazon.com/secrets-manager
    secretsmanager:
      endpoint: secretsmanager.REGION.amazonaws.com
      region: REGION 
      kmskey: "" 
      credentials: 
        accesskey: "${AWS_ACCESS_KEY}" 
        secretkey: "${AWS_SECRET_KEY}" 
        token: "" 
```

{{< /tab >}}

{{< tab "Reference" >}}

For complete documentation, see the [configuration page]({{< relref "/tutorials/configuration.md" >}}).

| <div style="width:150px"> Key  </div>                        | Description                    |
|-----------------------------|--------------------------------|
| `address`                     | The network address and port the KES server listens to on startup. Defaults to port `7373` on all host network interfaces. |
| `admin.identity`              | The admin identity. Clients connecting with a TLS certificate or API key whose identity (`kes identity of client.cert`) matches this value have access to all KES API operations. Specify `disabled` to remove the admin identity and rely only on the `policy` configuration for controlling identity and access management to KES. The field is required. |
| `tls`                         | The TLS private key and certificate used by KES for establishing TLS-secured communications. Specify the full path for both the private `.key` and public `.cert` to the `key` and `cert` fields, respectively. |
| `policy`                      | Specify one or more [policies]({{< relref "/tutorials/configuration.md#policy-configuration" >}}) to control access to the KES server. MinIO SSE requires access to the following KES cryptographic APIs: <br><br> `/v1/key/create/*` <br> `/v1/key/generate/*` <br> `/v1/key/decrypt/*` <br><br> Specifying additional keys does not expand MinIO SSE functionality and may violate security best practices around providing unnecessary client access to cryptographic key operations. <br><br> You can restrict the range of key names MinIO can create as part of performing SSE by specifying a prefix before the `*`. For example, `minio-sse-*` only grants access to `create`, `generate`, or `decrypt` keys using the `minio-sse-` prefix. <br><br>KES uses mTLS to authorize connecting clients by comparing the hash of the TLS certificate against the `identities` of each configured policy. Use the `kes identity of` command to compute the identity of the MinIO mTLS certificate and add it to the `policy.<NAME>.identities` array to associate MinIO to the `<NAME>` policy. |
| `cache`                       | Specify expiration of cached keys in `#h#m#s` format. Unexpired keys may be used in the event the KMS becomes temporarily unavailable. <br><br> Entries may be set for `any` key, `unused` keys, or `offline` keys. <br><br> If `any` is not set, KES uses `5m`; `offline` defaults to `0s` (disabled). Always set `unused` together with `any`: in KES `2025-03-12T09-35-18Z.aursu.1`, when `unused` is not set, the server sets `any` to `30s` and does not evict unused keys. |
| `log`                         | The level of `error` events on STDERR and `audit` events on STDOUT: `DEBUG`, `INFO`, `WARN`, `ERROR`, `on` (same as `INFO`) or `off`. Both default to `INFO`. |
| `keystore.aws.secretsmanager` | Use this section of values to configure the AWS Secrets Manager and AWS KMS. |
| `keystore.aws.secretsmanager.endpoint` | The endpoint for the Secrets Manager service, including the region. For example, `secretsmanager.us-east-1.amazonaws.com`. |
| `keystore.aws.secretsmanager.region` | The AWS region to use for other AWS services. |
| `keystore.aws.secretsmanager.kmskey` | The root KMS Key to use for cryptographic operations. Formerly known as the Customer Master Key. |
| `keystore.aws.secretsmanager.credentials` | The AWS Credentials to use for performing authenticated operations against Secrets Manager and KMS. The specified credentials *must* have the [appropriate permissions](https://aursu.github.io/minio/operations/server-side-encryption/configure-minio-kes.html). <br><br> Make entries for both `accesskey` and `secretkey`. The entry for `token` is typically optional. |
{{< /tab >}}
{{< /tabs >}}
