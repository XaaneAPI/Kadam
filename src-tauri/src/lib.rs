mod storage;

use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use storage::{AppStorage, BackupSummary};

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct SaveRequest {
    json: String,
}

fn storage() -> Result<AppStorage, String> {
    AppStorage::open_default().map_err(|error| error.to_string())
}

#[tauri::command]
fn initialize_app() -> Result<String, String> {
    let store = storage()?;
    store.initialize().map_err(|error| error.to_string())?;
    Ok(store.data_dir().display().to_string())
}

#[tauri::command]
fn load_app_state() -> Result<Option<String>, String> {
    storage()?.load_state().map_err(|error| error.to_string())
}

#[tauri::command]
fn save_app_state(request: SaveRequest) -> Result<(), String> {
    serde_json::from_str::<serde_json::Value>(&request.json)
        .map_err(|error| format!("State is not valid JSON: {error}"))?;
    storage()?
        .save_state(&request.json)
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn write_daily_journal(date: String, markdown: String) -> Result<String, String> {
    storage()?
        .write_journal(&date, &markdown)
        .map(|path| path.display().to_string())
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn create_backup() -> Result<BackupSummary, String> {
    storage()?
        .create_backup()
        .map_err(|error| error.to_string())
}

/// Opens one of the application's own folders in Windows Explorer. `kind` selects a
/// known folder; a path is never accepted from the frontend.
#[tauri::command]
fn open_app_folder(kind: String) -> Result<String, String> {
    let store = storage()?;
    store.initialize().map_err(|error| error.to_string())?;
    let folder = store
        .known_folder(&kind)
        .map_err(|error| error.to_string())?;
    std::fs::create_dir_all(&folder).map_err(|error| error.to_string())?;
    #[cfg(target_os = "windows")]
    std::process::Command::new("explorer")
        .arg(&folder)
        .spawn()
        .map_err(|error| format!("Could not open the folder: {error}"))?;
    Ok(folder.display().to_string())
}

/// Writes a full JSON backup into Documents. The webview cannot perform a browser
/// download, so the desktop build saves the file itself.
#[tauri::command]
fn export_backup_file(json: String) -> Result<String, String> {
    serde_json::from_str::<serde_json::Value>(&json)
        .map_err(|error| format!("Backup is not valid JSON: {error}"))?;
    storage()?
        .write_export(&json)
        .map(|path| path.display().to_string())
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn local_paths() -> Result<Vec<PathBuf>, String> {
    let store = storage()?;
    Ok(vec![
        store.data_dir().to_owned(),
        store.journal_dir(),
        store.backup_dir(),
    ])
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|_| {
            storage()
                .and_then(|store| store.initialize().map_err(|error| error.to_string()))
                .map_err(std::io::Error::other)?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            initialize_app,
            load_app_state,
            save_app_state,
            write_daily_journal,
            create_backup,
            open_app_folder,
            export_backup_file,
            local_paths
        ])
        .run(tauri::generate_context!())
        .expect("error while running KadamOne");
}
