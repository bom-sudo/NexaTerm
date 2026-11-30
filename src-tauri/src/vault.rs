//! Master password: encrypts every saved password and key passphrase before it reaches the
//! operating system's credential store.
//!
//! Master Password: รหัสผ่านที่บันทึกไว้ทุกตัวถูกเข้ารหัสด้วยกุญแจที่ได้จาก Master Password ก่อนเก็บลง
//! Credential Manager / keyring โปรแกรมอื่นที่อ่านที่เก็บรหัสผ่านได้จะเห็นแค่ข้อมูลที่ถอดไม่ได้
//!
//! * Key: Argon2id (64 MiB, 3 passes) over the master password and a random 16-byte salt.
//! * Each secret: AES-256-GCM with a random 96-bit nonce, stored as `nxv1:<base64(nonce|ciphertext)>`.
//! * A known plaintext encrypted with the key ("verifier") tells a wrong master password apart.
//! * The key lives only in memory while unlocked and is wiped on lock.

use crate::credentials::SecretStore;
use crate::error::{AppError, AppResult};
use aes_gcm::aead::{Aead, KeyInit};
use aes_gcm::{Aes256Gcm, Nonce};
use argon2::{Algorithm, Argon2, Params, Version};
use base64::Engine;
use serde::{Deserialize, Serialize};
use std::sync::{Arc, Mutex};
use zeroize::{Zeroize, Zeroizing};

const PREFIX: &str = "nxv1:";
const VERIFIER_TEXT: &str = "nexaterm-vault-ok";
pub const META_KEY: &str = "vault.meta";
pub const SECRET_KINDS: [&str; 2] = ["password", "passphrase"];

type Key = Zeroizing<[u8; 32]>;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct VaultMeta {
    pub version: u32,
    pub salt: String,
    pub m_cost_kib: u32,
    pub t_cost: u32,
    pub p_cost: u32,
    pub verifier: String,
}

fn b64() -> base64::engine::GeneralPurpose {
    base64::engine::general_purpose::STANDARD
}

fn derive(password: &str, salt: &[u8], m: u32, t: u32, p: u32) -> AppResult<Key> {
    let params = Params::new(m, t, p, Some(32)).map_err(|e| AppError::Other(format!("Argon2 parameters: {e}")))?;
    let mut out = Zeroizing::new([0u8; 32]);
    Argon2::new(Algorithm::Argon2id, Version::V0x13, params)
        .hash_password_into(password.as_bytes(), salt, out.as_mut())
        .map_err(|e| AppError::Other(format!("Argon2: {e}")))?;
    Ok(out)
}

fn encrypt_with(key: &Key, plaintext: &str) -> AppResult<String> {
    let cipher = Aes256Gcm::new_from_slice(key.as_ref()).map_err(|_| AppError::Other("bad key length".into()))?;
    let nonce_bytes: [u8; 12] = rand::random();
    let ct = cipher
        .encrypt(&Nonce::from(nonce_bytes), plaintext.as_bytes())
        .map_err(|_| AppError::Other("encryption failed".into()))?;
    let mut blob = nonce_bytes.to_vec();
    blob.extend_from_slice(&ct);
    Ok(format!("{PREFIX}{}", b64().encode(blob)))
}

fn decrypt_with(key: &Key, stored: &str) -> AppResult<String> {
    let raw = stored.strip_prefix(PREFIX).ok_or_else(|| AppError::Credential("not an encrypted secret".into()))?;
    let blob = b64().decode(raw).map_err(|_| AppError::Credential("damaged encrypted secret".into()))?;
    if blob.len() < 12 + 16 {
        return Err(AppError::Credential("damaged encrypted secret".into()));
    }
    let (nonce, ct) = blob.split_at(12);
    let nonce: [u8; 12] = nonce.try_into().expect("12 bytes");
    let cipher = Aes256Gcm::new_from_slice(key.as_ref()).map_err(|_| AppError::Other("bad key length".into()))?;
    let pt = Zeroizing::new(
        cipher
            .decrypt(&Nonce::from(nonce), ct)
            .map_err(|_| AppError::Credential("cannot decrypt (wrong master password or damaged secret)".into()))?,
    );
    String::from_utf8(pt.to_vec()).map_err(|_| AppError::Credential("damaged encrypted secret".into()))
}

/// New vault parameters and the matching key for `password`.
pub fn create(password: &str, m_cost_kib: u32, t_cost: u32) -> AppResult<(VaultMeta, Key)> {
    validate_new_password(password)?;
    let salt: [u8; 16] = rand::random();
    let key = derive(password, &salt, m_cost_kib, t_cost, 1)?;
    let verifier = encrypt_with(&key, VERIFIER_TEXT)?;
    Ok((VaultMeta { version: 1, salt: b64().encode(salt), m_cost_kib, t_cost, p_cost: 1, verifier }, key))
}

/// Key for `password`, or an error if it is not the master password.
pub fn open(meta: &VaultMeta, password: &str) -> AppResult<Key> {
    let salt = b64().decode(&meta.salt).map_err(|_| AppError::Credential("damaged vault settings".into()))?;
    let key = derive(password, &salt, meta.m_cost_kib, meta.t_cost, meta.p_cost)?;
    match decrypt_with(&key, &meta.verifier) {
        Ok(v) if v == VERIFIER_TEXT => Ok(key),
        _ => Err(AppError::AuthFailed("Wrong master password".into())),
    }
}

pub fn validate_new_password(password: &str) -> AppResult<()> {
    if password.chars().count() < 8 {
        return Err(AppError::Validation("The master password must have at least 8 characters".into()));
    }
    if password.len() > 1024 {
        return Err(AppError::Validation("The master password is too long".into()));
    }
    Ok(())
}

/// Production Argon2 cost: 64 MiB, 3 passes (about half a second on a typical PC).
pub const M_COST_KIB: u32 = 64 * 1024;
pub const T_COST: u32 = 3;

/// SecretStore that encrypts values while the vault is enabled. Values written before the vault
/// was enabled (plain text) are still read normally until they are migrated.
pub struct Vault {
    inner: Arc<dyn SecretStore>,
    key: Mutex<Option<Key>>,
    meta: Mutex<Option<VaultMeta>>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct VaultStatus {
    pub enabled: bool,
    pub unlocked: bool,
}

impl Vault {
    pub fn new(inner: Arc<dyn SecretStore>, meta: Option<VaultMeta>) -> Self {
        Self { inner, key: Mutex::new(None), meta: Mutex::new(meta) }
    }

    pub fn status(&self) -> VaultStatus {
        VaultStatus { enabled: self.meta.lock().unwrap().is_some(), unlocked: self.key.lock().unwrap().is_some() }
    }

    pub fn meta(&self) -> Option<VaultMeta> {
        self.meta.lock().unwrap().clone()
    }

    pub fn unlock(&self, password: &str) -> AppResult<()> {
        let meta = self.meta().ok_or_else(|| AppError::Validation("No master password is set".into()))?;
        let key = open(&meta, password)?;
        *self.key.lock().unwrap() = Some(key);
        Ok(())
    }

    pub fn lock(&self) {
        if let Some(mut k) = self.key.lock().unwrap().take() {
            k.zeroize();
        }
    }

    fn current_key(&self) -> AppResult<Key> {
        self.key.lock().unwrap().clone().ok_or(AppError::Locked)
    }

    /// Re-write the given secret keys with the current encryption state (used after enabling,
    /// changing or disabling the master password). `read` is the key used to decrypt existing values.
    fn rewrite(&self, keys: &[String], read: Option<&Key>, write: Option<&Key>) -> AppResult<usize> {
        let mut n = 0;
        for k in keys {
            let Some(stored) = self.inner.get(k)? else { continue };
            let plain = Zeroizing::new(if stored.starts_with(PREFIX) {
                let key = read.ok_or_else(|| AppError::Credential("locked".into()))?;
                decrypt_with(key, &stored)?
            } else {
                stored
            });
            let new_value = match write {
                Some(key) => encrypt_with(key, &plain)?,
                None => plain.to_string(),
            };
            self.inner.set(k, &new_value)?;
            n += 1;
        }
        Ok(n)
    }

    /// Turn the master password on and encrypt the existing secrets `keys`.
    pub fn enable(&self, password: &str, keys: &[String]) -> AppResult<VaultMeta> {
        self.enable_with_cost(password, keys, M_COST_KIB, T_COST)
    }

    pub fn enable_with_cost(&self, password: &str, keys: &[String], m: u32, t: u32) -> AppResult<VaultMeta> {
        if self.meta().is_some() {
            return Err(AppError::Validation("A master password is already set".into()));
        }
        let (meta, key) = create(password, m, t)?;
        self.rewrite(keys, None, Some(&key))?;
        *self.meta.lock().unwrap() = Some(meta.clone());
        *self.key.lock().unwrap() = Some(key);
        Ok(meta)
    }

    /// Change the master password and re-encrypt `keys`.
    pub fn change(&self, old: &str, new: &str, keys: &[String]) -> AppResult<VaultMeta> {
        let meta = self.meta().ok_or_else(|| AppError::Validation("No master password is set".into()))?;
        let old_key = open(&meta, old)?;
        let (new_meta, new_key) = create(new, meta.m_cost_kib, meta.t_cost)?;
        self.rewrite(keys, Some(&old_key), Some(&new_key))?;
        *self.meta.lock().unwrap() = Some(new_meta.clone());
        *self.key.lock().unwrap() = Some(new_key);
        Ok(new_meta)
    }

    /// Turn the master password off: secrets go back to the credential store unencrypted.
    pub fn disable(&self, password: &str, keys: &[String]) -> AppResult<()> {
        let meta = self.meta().ok_or_else(|| AppError::Validation("No master password is set".into()))?;
        let key = open(&meta, password)?;
        self.rewrite(keys, Some(&key), None)?;
        *self.meta.lock().unwrap() = None;
        self.lock();
        Ok(())
    }

    /// Forgotten master password: delete the encrypted secrets (they cannot be recovered).
    pub fn reset(&self, keys: &[String]) -> AppResult<usize> {
        let mut n = 0;
        for k in keys {
            if let Some(v) = self.inner.get(k)? {
                if v.starts_with(PREFIX) {
                    self.inner.delete(k)?;
                    n += 1;
                }
            }
        }
        *self.meta.lock().unwrap() = None;
        self.lock();
        Ok(n)
    }
}

impl SecretStore for Vault {
    fn set(&self, key: &str, secret: &str) -> AppResult<()> {
        if self.meta().is_some() {
            let k = self.current_key()?;
            self.inner.set(key, &encrypt_with(&k, secret)?)
        } else {
            self.inner.set(key, secret)
        }
    }

    fn get(&self, key: &str) -> AppResult<Option<String>> {
        match self.inner.get(key)? {
            Some(v) if v.starts_with(PREFIX) => {
                let k = self.current_key()?;
                decrypt_with(&k, &v).map(Some)
            }
            other => Ok(other),
        }
    }

    fn delete(&self, key: &str) -> AppResult<()> {
        self.inner.delete(key)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::credentials::MemoryStore;

    // Small Argon2 cost keeps the tests fast; production uses M_COST_KIB / T_COST.
    const M: u32 = 256;
    const T: u32 = 1;

    fn keys() -> Vec<String> {
        vec!["NexaTerm/a/password".into(), "NexaTerm/a/passphrase".into(), "NexaTerm/b/password".into()]
    }

    #[test]
    fn encrypt_roundtrip_and_tamper() {
        let (meta, key) = create("correct horse", M, T).unwrap();
        let c = encrypt_with(&key, "s3cr3t").unwrap();
        assert!(c.starts_with(PREFIX) && !c.contains("s3cr3t"));
        assert_eq!(decrypt_with(&key, &c).unwrap(), "s3cr3t");
        assert_ne!(encrypt_with(&key, "s3cr3t").unwrap(), c, "random nonce per value");
        let mut bad = c.clone();
        bad.replace_range(bad.len() - 2.., "AA");
        assert!(decrypt_with(&key, &bad).is_err());
        assert!(open(&meta, "wrong horse").is_err());
        assert!(open(&meta, "correct horse").is_ok());
        assert!(create("short", M, T).is_err());
    }

    #[test]
    fn enable_lock_unlock_change_disable() {
        let inner: Arc<dyn SecretStore> = Arc::new(MemoryStore::default());
        inner.set("NexaTerm/a/password", "pw-a").unwrap();
        inner.set("NexaTerm/b/password", "pw-b").unwrap();
        let v = Vault::new(inner.clone(), None);

        v.enable_with_cost("master-one", &keys(), M, T).unwrap();
        // Stored values are encrypted; reading through the vault gives the originals.
        assert!(inner.get("NexaTerm/a/password").unwrap().unwrap().starts_with(PREFIX));
        assert_eq!(v.get("NexaTerm/a/password").unwrap().as_deref(), Some("pw-a"));
        assert_eq!(v.get("NexaTerm/a/passphrase").unwrap(), None);

        v.lock();
        assert!(!v.status().unlocked && v.status().enabled);
        assert!(v.get("NexaTerm/a/password").is_err(), "locked vault does not hand out secrets");
        assert!(v.set("NexaTerm/c/password", "x").is_err(), "locked vault refuses new secrets");
        assert!(v.unlock("nope-nope").is_err());
        v.unlock("master-one").unwrap();
        v.set("NexaTerm/c/password", "pw-c").unwrap();
        assert!(inner.get("NexaTerm/c/password").unwrap().unwrap().starts_with(PREFIX));

        let mut all = keys();
        all.push("NexaTerm/c/password".into());
        v.change("master-one", "master-two", &all).unwrap();
        v.lock();
        assert!(v.unlock("master-one").is_err());
        v.unlock("master-two").unwrap();
        assert_eq!(v.get("NexaTerm/c/password").unwrap().as_deref(), Some("pw-c"));

        v.disable("master-two", &all).unwrap();
        assert!(!v.status().enabled);
        assert_eq!(inner.get("NexaTerm/b/password").unwrap().as_deref(), Some("pw-b"));
        assert_eq!(v.get("NexaTerm/c/password").unwrap().as_deref(), Some("pw-c"));
    }

    #[test]
    fn reset_deletes_only_encrypted_secrets() {
        let inner: Arc<dyn SecretStore> = Arc::new(MemoryStore::default());
        inner.set("NexaTerm/a/password", "pw-a").unwrap();
        let v = Vault::new(inner.clone(), None);
        v.enable_with_cost("master-one", &keys(), M, T).unwrap();
        inner.set("NexaTerm/z/password", "plain-left-alone").unwrap();
        let mut all = keys();
        all.push("NexaTerm/z/password".into());
        assert_eq!(v.reset(&all).unwrap(), 1);
        assert!(!v.status().enabled);
        assert_eq!(inner.get("NexaTerm/a/password").unwrap(), None);
        assert_eq!(inner.get("NexaTerm/z/password").unwrap().as_deref(), Some("plain-left-alone"));
    }

    #[test]
    fn production_cost_is_reasonable() {
        let start = std::time::Instant::now();
        let (meta, _) = create("a-real-master-password", M_COST_KIB, T_COST).unwrap();
        let took = start.elapsed();
        assert_eq!((meta.m_cost_kib, meta.t_cost), (65536, 3));
        assert!(took.as_secs() < 10, "Argon2 took {took:?}");
    }
}
