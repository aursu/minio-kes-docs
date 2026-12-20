---
title: Fortanix SDKMS
date: 2023-02-08
lastmod: :git
draft: false
tableOfContents: true
---

This tutorial shows how to setup a KES server that uses [Fortanix SDKMS](https://fortanix.com/platform/data-security-manager) as a persistent and secure key store:

```goat
                 +-----------------------------------------+
 .----------.    |    .----------.     .--------------.    |
| KES Client +<--+-->+ KES Server +<->+ Fortanix SDKMS |   |
 '----------'    |    '----------'     '--------------'    |
                 +-----------------------------------------+
```

## Fortanix SDKMS

1. Create Application

   Register a new application that can authenticate and communicate to the Fortanix SDKMS instance.
     
   - Go to the ` Apps` section in the Fortanix SDKMS UI.
   
     ![Step 1](/images/fortanix-sdkms-step1.png)
   
   - Give the application a descriptive name, such as `KES`
   - Select `REST API` as the integration 
   - Choose `API Key` as the authentication method
   
     ![Step 2](/images/fortanix-sdkms-step2.png)

2. Assign Group

   The assigned group serves as the default for the application.
   Newly created keys belong to this group unless you specify an explicit group ID in the KES configuration file.

   ![Step 3](/images/fortanix-sdkms-step3.png)

3. Create the application and copy the application's API key. 

   This key is the access credential KES uses to talk to Fortanix SDKMS.
   
   ![Step 4](/images/fortanix-sdkms-step4.png)

## KES Server setup

The KES Server requires a TLS private key and certificate.

The KES server is secure by default and can only run with TLS. 
This tutorial uses self-signed certificates for simplicity.

{{< admonition type="note" >}}
For a production setup we highly recommend to use a certificate signed by trusted Certificate Authority.
This can be either your internal CA or a public CA such as [Let's Encrypt](https://letsencrypt.org).
{{< /admonition >}}

1. Generate a TLS private key and certificate for the KES server
 
   The following command generates a new TLS private key `server.key` and a self-signed X.509 certificate `server.cert` that is issued for the IP `127.0.0.1` and DNS name `localhost` (as SAN). 
   Customize the command to match your setup.
   
   ```sh {.copy}
   kes identity new --key server.key --cert server.cert --ip "127.0.0.1" --dns localhost
   ```
   
   {{< admonition type="tip" >}}
   Any other tooling for X.509 certificate generation works as well. 
   For example, you could use `openssl`:
   
   ```sh {.copy}
   openssl ecparam -genkey -name prime256v1 | openssl ec -out server.key
   
   openssl req -new -x509 -days 30 -key server.key -out server.cert \
       -subj "/C=/ST=/L=/O=/CN=localhost" -addext "subjectAltName = IP:127.0.0.1"
   ```
   {{< /admonition >}}

2. Create a private key and certificate

   ```sh {.copy}
   kes identity new --key=app.key --cert=app.cert app
   ```

   You can compute the `app` identity anytime.
   ```sh {.copy}
   kes identity of app.cert
   ```

3. Create Configuration file

   Create the [config file]({{< relref "/tutorials/configuration.md#config-file" >}}) named `server-config.yml`:
   
   ```yaml {.copy}
   address: 0.0.0.0:7373
   
   admin:
     identity: disabled  # We disable the admin identity since we don't need it in this guide 
      
   tls:
     key : server.key
     cert: server.cert
      
   policy:
     my-app:
       allow:
       - /v1/key/create/my-app*
       - /v1/key/generate/my-app*
       - /v1/key/decrypt/my-app*
       identities:
       - ${APP_IDENTITY}

   keystore:
     fortanix:
       sdkms:
         endpoint: "<your-fortanix-sdkms-endpoint>"    # Use your Fortanix instance endpoint.
         credentials:
           key: "<your-api-key>" # Insert the application's API key
   ```

4. Start a KES server in a new window/tab:  
   
   ```sh {.copy}
   export APP_IDENTITY=$(kes identity of app.cert)
   
   kes server --config=server-config.yml
   ```
   

5. In the other tab, connect to the server
  
   ```sh {.copy}
   export MINIO_KES_CERT_FILE=app.cert
   export MINIO_KES_KEY_FILE=app.key
   kes key create -k my-app-key
    ```
   {{< admonition type="note">}}
   `-k` is required because we use self-signed certificates.
   {{< /admonition >}}

6. Generate a data key with the previously created `my-app-key` and decrypt its ciphertext:

   ```sh
   $ kes key dek my-app-key -k
   {"plaintext":"iVf3PEP8aQ9uROaUuSnkDuLgc3jfdSeq1s7nzNlB0hk=","ciphertext":"rVwHU1O540L18hA9RYaBaNm1vJoJy90BuTno5fer/2JCv6faEa8o/aqHKSV2V6Ja6P8DIa8ykP+RsOnhpib8IjYzEg46jnrwatk0ng=="}
   ```   
   ```sh {.copy}
   kes key decrypt my-app-key <base64-ciphertext> -k
   ```

## Using KES with a MinIO Server

MinIO Server requires KES to enable server-side data encryption.

See the [KES for MinIO instruction guide]({{< relref "/tutorials/kes-for-minio.md" >}}) for additional steps needed to use your new KES Server with a MinIO Server.

## Configuration References

The following section describes the Key Encryption Service (KES) configuration settings to use Fortanix SDKMS as the root KMS to store external keys, such as the keys used for Server-Side Encryption on a MinIO Server.

{{< admonition title="MinIO Server Requires Expanded Permissions" type="important" >}}
Starting with [MinIO Server RELEASE.2023-02-17T17-52-43Z](https://github.com/aursu/minio/releases/tag/RELEASE.2023-02-17T17-52-43Z), MinIO requires expanded KES permissions for functionality. 
The example configuration in this section contains all required permissions.
{{< /admonition >}}


{{< tabs "fortanix-config" >}}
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
  fortanix:
    # https://www.fortanix.com/products/data-security-manager/key-management-service
    sdkms: 
      endpoint: "" 
      group_id: "" 
      credentials: 
        key: ""    
      tls:         
        ca: ""     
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
| `keystore.fortanix.sdkms.endpoint` | The Fortanix SDKMS endpoint - for example: https://sdkms.fortanix.com |
| `keystore.fortanix.sdkms.group_id` | An optional group ID newly created keys will be placed at. For example: `ce08d547-2a82-411e-ae2d-83655a4b7617` <br><br> If empty, the applications default group is used.  |
| `keystore.fortanix.sdkms.credentials` | The Fortanix SDKMS access credentials |
| `keystore.fortanix.sdkms.credentials.key` | The application's API key. For example: `NWMyMWZlNzktZDRmZS00NDFhLWFjMzMtNjZmY2U0Y2ViMThhOnJWQlh0M1lZaDcxZC1NNnh4OGV2MWNQSDVVSEt1eXEyaURqMHRrRU1pZDg=` |
| `keystore.fortanix.sdkms.tls` | The Fortanix SDKMS client TLS configuration |
| `keystore.fortanix.sdkms.tls.ca` | Path to one or more PEM-encoded CA certificates for verifying the Fortanix SDKMS TLS certificate. |
{{< /tab >}}
{{< /tabs >}}