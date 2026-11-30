use super::S;
use crate::database::{self, models::HistoryEntry, repo};
use crate::error::{AppError, AppResult};
use serde::Serialize;
use std::path::PathBuf;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppInfo {
    version: String,
    data_dir: String,
    portable: bool,
    data_notice: Option<String>,
    schema_version: i64,
    os: String,
    /// Dev builds only: scene name for README screenshots (NEXATERM_SHOWCASE).
    showcase: Option<String>,
}

#[tauri::command]
pub fn app_info(state: S) -> AppResult<AppInfo> {
    let db = state.db.lock().unwrap();
    Ok(AppInfo {
        version: env!("CARGO_PKG_VERSION").into(),
        data_dir: state.data_dir.display().to_string(),
        portable: state.portable,
        data_notice: state.data_notice.clone(),
        schema_version: database::schema_version(&db)?,
        os: format!("{} {}", std::env::consts::OS, std::env::consts::ARCH),
        showcase: if cfg!(debug_assertions) { std::env::var("NEXATERM_SHOWCASE").ok() } else { None },
    })
}

#[tauri::command]
pub fn settings_get(state: S) -> AppResult<serde_json::Map<String, serde_json::Value>> {
    let mut m = repo::get_settings(&state.db.lock().unwrap())?;
    m.retain(|k, _| !k.starts_with("vault."));
    Ok(m)
}

#[tauri::command]
pub fn settings_set(state: S, key: String, value: serde_json::Value) -> AppResult<()> {
    // Master-password data is only written by the vault commands.
    if key.starts_with("vault.") {
        return Err(AppError::Validation("Invalid setting key".into()));
    }
    repo::set_setting(&state.db.lock().unwrap(), &key, &value)
}

#[tauri::command]
pub fn db_backup(state: S, path: String) -> AppResult<()> {
    let dest = PathBuf::from(&path);
    if dest.extension().is_none() {
        return Err(AppError::Validation("Backup file needs an extension (e.g. .db)".into()));
    }
    database::backup_to(&state.db.lock().unwrap(), &dest)
}

/// Restore replaces the live database content after validating the file. Secrets in Credential
/// Manager are untouched; restored sessions keep working on the same Windows account.
#[tauri::command]
pub fn db_restore(state: S, path: String) -> AppResult<()> {
    let src = PathBuf::from(&path);
    database::validate_backup(&src)?;
    let mut db = state.db.lock().unwrap();
    // Safety copy of the current DB before restore.
    let safety = state.data_dir.join(format!("pre-restore-{}.db", chrono::Local::now().format("%Y%m%d-%H%M%S")));
    database::backup_to(&db, &safety)?;
    db.restore(rusqlite::MAIN_DB, &src, None::<fn(rusqlite::backup::Progress)>)?;
    database::migrate(&db)?;
    // The saved secrets in the credential store belong to the current master password, not to the
    // one in the backup: keep the current vault settings.
    match state.vault.meta() {
        Some(meta) => repo::set_setting(&db, crate::vault::META_KEY, &serde_json::to_value(meta).map_err(|e| AppError::Other(e.to_string()))?)?,
        None => repo::delete_setting(&db, crate::vault::META_KEY)?,
    }
    Ok(())
}

#[tauri::command]
pub fn history_list(state: S, limit: Option<i64>) -> AppResult<Vec<HistoryEntry>> {
    repo::list_history(&state.db.lock().unwrap(), limit.unwrap_or(50).clamp(1, 500))
}

#[tauri::command]
pub fn history_clear(state: S) -> AppResult<()> {
    repo::clear_history(&state.db.lock().unwrap())
}

#[tauri::command]
pub fn job_cancel(state: S, job_id: String) -> bool {
    state.cancel_job(&job_id)
}

// ---------------------------------------------------------------- master password

/// Every credential-store key NexaTerm may have written (each session's password and passphrase).
fn secret_keys(state: &crate::state::AppState) -> AppResult<Vec<String>> {
    let sessions = repo::list_sessions(&state.db.lock().unwrap())?;
    Ok(sessions
        .iter()
        .flat_map(|s| crate::vault::SECRET_KINDS.iter().map(move |k| crate::credentials::target(&s.id, k)))
        .collect())
}

fn save_vault_meta(state: &crate::state::AppState) -> AppResult<()> {
    let db = state.db.lock().unwrap();
    match state.vault.meta() {
        Some(meta) => repo::set_setting(&db, crate::vault::META_KEY, &serde_json::to_value(meta).map_err(|e| AppError::Other(e.to_string()))?),
        None => repo::delete_setting(&db, crate::vault::META_KEY),
    }
}

#[tauri::command]
pub fn vault_status(state: S) -> crate::vault::VaultStatus {
    state.vault.status()
}

/// Argon2 takes a moment on purpose; run it off the UI thread.
async fn blocking<T: Send + 'static>(f: impl FnOnce() -> AppResult<T> + Send + 'static) -> AppResult<T> {
    tokio::task::spawn_blocking(f).await.map_err(|e| AppError::Other(e.to_string()))?
}

#[tauri::command]
pub async fn vault_enable(state: S<'_>, password: String) -> AppResult<()> {
    let keys = secret_keys(&state)?;
    let vault = state.vault.clone();
    blocking(move || vault.enable(&password, &keys).map(|_| ())).await?;
    save_vault_meta(&state)?;
    log::info!("master password enabled");
    Ok(())
}

#[tauri::command]
pub async fn vault_unlock(state: S<'_>, password: String) -> AppResult<()> {
    let vault = state.vault.clone();
    blocking(move || vault.unlock(&password)).await
}

#[tauri::command]
pub fn vault_lock(state: S) {
    state.vault.lock();
    log::info!("locked");
}

#[tauri::command]
pub async fn vault_change(state: S<'_>, old_password: String, new_password: String) -> AppResult<()> {
    let keys = secret_keys(&state)?;
    let vault = state.vault.clone();
    blocking(move || vault.change(&old_password, &new_password, &keys).map(|_| ())).await?;
    save_vault_meta(&state)?;
    log::info!("master password changed");
    Ok(())
}

#[tauri::command]
pub async fn vault_disable(state: S<'_>, password: String) -> AppResult<()> {
    let keys = secret_keys(&state)?;
    let vault = state.vault.clone();
    blocking(move || vault.disable(&password, &keys)).await?;
    save_vault_meta(&state)?;
    log::info!("master password turned off");
    Ok(())
}

/// Forgotten master password: removes the encrypted saved passwords; sessions are kept.
#[tauri::command]
pub fn vault_reset(state: S) -> AppResult<usize> {
    let keys = secret_keys(&state)?;
    let n = state.vault.reset(&keys)?;
    save_vault_meta(&state)?;
    log::warn!("master password reset; {n} saved secret(s) removed");
    Ok(n)
}
