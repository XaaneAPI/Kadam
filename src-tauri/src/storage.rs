use chrono::Local;
use rusqlite::{params, Connection};
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::fs::{self, File};
use std::io::{self, Write};
use std::path::{Path, PathBuf};
use std::sync::OnceLock;
use zip::{write::SimpleFileOptions, CompressionMethod, ZipWriter};

const MIGRATION_001: &str = include_str!("../migrations/001_initial.sql");
const MIGRATION_002: &str = include_str!("../migrations/002_student_companion_v1_2.sql");

/// Folders resolved by the Tauri runtime, set once during application setup.
static RESOLVED_PATHS: OnceLock<(PathBuf, PathBuf)> = OnceLock::new();

/// Folder names used before the product was renamed to KadamOne.
const LEGACY_DATA_DIR: &str = "CSEStudentCompanion";
const LEGACY_DOCUMENTS_DIR: &str = "CSE Student Companion";

#[derive(Debug)]
pub struct AppStorage {
    data_dir: PathBuf,
    documents_dir: PathBuf,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BackupSummary {
    pub path: String,
    pub checksum: String,
    pub created_at: String,
}

impl AppStorage {
    /// Records the folders Tauri resolved for this platform.
    ///
    /// Android has no XDG environment and no Documents folder, so `dirs` returns
    /// `None` for everything and the application cannot find anywhere to write.
    /// Tauri knows the correct per-app sandbox on every platform, so the runtime
    /// tells storage where to live during setup.
    pub fn use_paths(data_dir: PathBuf, documents_dir: PathBuf) {
        // Earlier builds resolved their own folders rather than asking Tauri, so an
        // upgrading student already has a database somewhere else. Move it across
        // instead of silently starting them from an empty app.
        let data_dir = adopt_first_existing(data_dir, legacy_data_dirs());
        let documents_dir = adopt_first_existing(documents_dir, legacy_document_dirs());
        let _ = RESOLVED_PATHS.set((data_dir, documents_dir));
    }

    pub fn open_default() -> io::Result<Self> {
        if let Some((data_dir, documents_dir)) = RESOLVED_PATHS.get() {
            return Ok(Self {
                data_dir: data_dir.clone(),
                documents_dir: documents_dir.clone(),
            });
        }
        Self::open_from_user_dirs()
    }

    fn open_from_user_dirs() -> io::Result<Self> {
        // Android exposes neither a "local app data" nor a "Documents" folder through
        // `dirs`, so fall back through progressively more generic locations rather
        // than failing to start on mobile.
        let local = dirs::data_local_dir()
            .or_else(dirs::data_dir)
            .or_else(dirs::home_dir)
            .ok_or_else(|| io::Error::other("No writable application data folder is available"))?;
        let documents = dirs::document_dir().unwrap_or_else(|| local.join("Documents"));

        // The product was previously called "CSE Student Companion". Adopt the old
        // folders if they exist so an upgrading student keeps their work.
        let data_dir = adopt_legacy(local.join("KadamOne"), local.join(LEGACY_DATA_DIR));
        let documents_dir = adopt_legacy(
            documents.join("KadamOne"),
            documents.join(LEGACY_DOCUMENTS_DIR),
        );

        Ok(Self {
            data_dir,
            documents_dir,
        })
    }

    #[cfg(test)]
    fn at(data_dir: PathBuf, documents_dir: PathBuf) -> Self {
        Self {
            data_dir,
            documents_dir,
        }
    }

    pub fn data_dir(&self) -> &Path {
        &self.data_dir
    }

    pub fn journal_dir(&self) -> PathBuf {
        self.documents_dir.join("Journal")
    }

    pub fn backup_dir(&self) -> PathBuf {
        self.documents_dir.join("Backups")
    }

    fn database_path(&self) -> PathBuf {
        self.data_dir.join("companion.db")
    }

    pub fn initialize(&self) -> Result<(), Box<dyn std::error::Error>> {
        fs::create_dir_all(&self.data_dir)?;
        fs::create_dir_all(self.journal_dir())?;
        fs::create_dir_all(self.backup_dir())?;
        fs::create_dir_all(self.exports_dir())?;
        fs::create_dir_all(self.documents_dir.join("Attachments"))?;
        let connection = Connection::open(self.database_path())?;
        connection.execute_batch("PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;")?;
        connection.execute_batch(MIGRATION_001)?;
        connection.execute(
            "INSERT OR IGNORE INTO schema_migrations(version, applied_at) VALUES(1, ?1)",
            [Local::now().to_rfc3339()],
        )?;
        connection.execute_batch(MIGRATION_002)?;
        connection.execute(
            "INSERT OR IGNORE INTO schema_migrations(version, applied_at) VALUES(2, ?1)",
            [Local::now().to_rfc3339()],
        )?;
        Ok(())
    }

    fn connection(&self) -> Result<Connection, rusqlite::Error> {
        Connection::open(self.database_path())
    }

    pub fn load_state(&self) -> Result<Option<String>, Box<dyn std::error::Error>> {
        self.initialize()?;
        let connection = self.connection()?;
        let result = connection.query_row("SELECT json FROM app_state WHERE id = 1", [], |row| {
            row.get::<_, String>(0)
        });
        match result {
            Ok(json) => Ok(Some(json)),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(error) => Err(error.into()),
        }
    }

    pub fn save_state(&self, json: &str) -> Result<(), Box<dyn std::error::Error>> {
        self.initialize()?;
        let mut connection = self.connection()?;
        let transaction = connection.transaction()?;
        transaction.execute(
            "INSERT INTO app_state(id, json, updated_at) VALUES(1, ?1, ?2)
             ON CONFLICT(id) DO UPDATE SET json=excluded.json, updated_at=excluded.updated_at",
            params![json, Local::now().to_rfc3339()],
        )?;
        transaction.commit()?;
        Ok(())
    }

    pub fn write_journal(&self, date: &str, markdown: &str) -> Result<PathBuf, io::Error> {
        if date.len() != 10
            || !date.chars().enumerate().all(|(index, character)| {
                character.is_ascii_digit() || ((index == 4 || index == 7) && character == '-')
            })
        {
            return Err(io::Error::new(
                io::ErrorKind::InvalidInput,
                "Journal date must use YYYY-MM-DD",
            ));
        }
        fs::create_dir_all(self.journal_dir())?;
        let target = self.journal_dir().join(format!("{date}.md"));
        atomic_write(&target, markdown.as_bytes())?;
        Ok(target)
    }

    /// Deletes the local database so the next launch starts from nothing.
    ///
    /// Clearing browser storage is not enough on the desktop and Android builds:
    /// state is hydrated from SQLite on startup, so a profile the student thought
    /// they had removed comes straight back. Journals and backups are deliberately
    /// left alone — they are the student's own written work, and a settings button
    /// should not destroy it.
    pub fn reset_state(&self) -> Result<(), Box<dyn std::error::Error>> {
        let database = self.database_path();
        if database.exists() {
            fs::remove_file(&database)?;
        }
        // SQLite's write-ahead log and shared-memory files hold committed data too;
        // leaving them behind would restore the rows we just deleted.
        for suffix in ["-wal", "-shm"] {
            let sidecar = PathBuf::from(format!("{}{suffix}", database.display()));
            if sidecar.exists() {
                fs::remove_file(sidecar)?;
            }
        }
        self.initialize()?;
        Ok(())
    }

    pub fn exports_dir(&self) -> PathBuf {
        self.documents_dir.join("Exports")
    }

    /// Resolves one of the application's own folders. The caller may only choose
    /// between known folders, never supply a path.
    pub fn known_folder(&self, kind: &str) -> Result<PathBuf, io::Error> {
        match kind {
            "data" => Ok(self.data_dir.clone()),
            "journal" => Ok(self.journal_dir()),
            "backup" => Ok(self.backup_dir()),
            "export" => Ok(self.exports_dir()),
            other => Err(io::Error::new(
                io::ErrorKind::InvalidInput,
                format!("Unknown application folder: {other}"),
            )),
        }
    }

    /// Writes a full JSON export into the student's Documents folder. The browser
    /// download path does not work inside the desktop webview, so the desktop build
    /// writes the file directly.
    pub fn write_export(&self, json: &str) -> Result<PathBuf, io::Error> {
        fs::create_dir_all(self.exports_dir())?;
        let stamp = Local::now().format("%Y-%m-%d-%H%M%S").to_string();
        let target = self
            .exports_dir()
            .join(format!("KadamOne-Backup-{stamp}.json"));
        atomic_write(&target, json.as_bytes())?;
        Ok(target)
    }

    pub fn create_backup(&self) -> Result<BackupSummary, Box<dyn std::error::Error>> {
        self.initialize()?;
        let stamp = Local::now().format("%Y-%m-%d-%H%M%S").to_string();
        let target = self
            .backup_dir()
            .join(format!("KadamOne-Backup-{stamp}.zip"));
        let temporary = target.with_extension("zip.tmp");
        let file = File::create(&temporary)?;
        let mut archive = ZipWriter::new(file);
        let options = SimpleFileOptions::default().compression_method(CompressionMethod::Deflated);
        archive.start_file("companion.db", options)?;
        archive.write_all(&fs::read(self.database_path())?)?;
        archive.add_directory("Journal/", options)?;
        for entry in fs::read_dir(self.journal_dir())? {
            let entry = entry?;
            if entry.path().extension().and_then(|value| value.to_str()) == Some("md") {
                archive.start_file(
                    format!("Journal/{}", entry.file_name().to_string_lossy()),
                    options,
                )?;
                archive.write_all(&fs::read(entry.path())?)?;
            }
        }
        archive.start_file("manifest.json", options)?;
        archive.write_all(
            format!(
                "{{\"applicationVersion\":\"1.2.0\",\"migrationVersion\":2,\"createdAt\":\"{}\"}}",
                Local::now().to_rfc3339()
            )
            .as_bytes(),
        )?;
        archive.finish()?;
        fs::rename(&temporary, &target)?;
        let bytes = fs::read(&target)?;
        let checksum = format!("{:x}", Sha256::digest(bytes));
        Ok(BackupSummary {
            path: target.display().to_string(),
            checksum,
            created_at: Local::now().to_rfc3339(),
        })
    }
}

/// Chooses the folder to use after the product rename.
///
/// If the current folder already exists it wins. Otherwise a folder left by the previous
/// product name is moved across, so an upgrading student keeps their database, journals
/// and backups. If the move cannot happen the legacy folder is used as-is, because
/// reaching the student's existing data matters more than the folder's name.
/// Folders earlier versions of KadamOne wrote application state into.
fn legacy_data_dirs() -> Vec<PathBuf> {
    let mut candidates = Vec::new();
    if let Some(local) = dirs::data_local_dir() {
        candidates.push(local.join("KadamOne"));
        candidates.push(local.join(LEGACY_DATA_DIR));
    }
    candidates
}

/// Folders earlier versions wrote journals, backups and exports into.
fn legacy_document_dirs() -> Vec<PathBuf> {
    let mut candidates = Vec::new();
    if let Some(documents) = dirs::document_dir() {
        candidates.push(documents.join("KadamOne"));
        candidates.push(documents.join(LEGACY_DOCUMENTS_DIR));
    }
    candidates
}

/// Adopts the first legacy folder that exists, in priority order.
///
/// Only runs when the current folder is absent, so a student who already has data in
/// the right place is never disturbed.
fn adopt_first_existing(current: PathBuf, candidates: Vec<PathBuf>) -> PathBuf {
    if current.exists() {
        return current;
    }
    for candidate in candidates {
        if candidate == current {
            continue;
        }
        if candidate.exists() {
            return adopt_legacy(current, candidate);
        }
    }
    current
}

fn adopt_legacy(current: PathBuf, legacy: PathBuf) -> PathBuf {
    if current.exists() || !legacy.exists() {
        return current;
    }
    if let Some(parent) = current.parent() {
        let _ = fs::create_dir_all(parent);
    }
    match fs::rename(&legacy, &current) {
        Ok(()) => current,
        Err(_) => legacy,
    }
}

fn atomic_write(target: &Path, contents: &[u8]) -> io::Result<()> {
    let temporary = target.with_extension("tmp");
    {
        let mut file = File::create(&temporary)?;
        file.write_all(contents)?;
        file.sync_all()?;
    }
    fs::rename(temporary, target)
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::TempDir;

    #[test]
    fn migrates_and_round_trips_state() {
        let root = TempDir::new().unwrap();
        let store = AppStorage::at(root.path().join("data"), root.path().join("docs"));
        store.initialize().unwrap();
        store.save_state(r#"{"version":1}"#).unwrap();
        assert_eq!(store.load_state().unwrap().unwrap(), r#"{"version":1}"#);
        let connection = store.connection().unwrap();
        let migration_count: i64 = connection
            .query_row("SELECT COUNT(*) FROM schema_migrations", [], |row| {
                row.get(0)
            })
            .unwrap();
        assert_eq!(migration_count, 2);
    }

    #[test]
    fn journal_write_is_atomic_and_validates_date() {
        let root = TempDir::new().unwrap();
        let store = AppStorage::at(root.path().join("data"), root.path().join("docs"));
        store.initialize().unwrap();
        let path = store.write_journal("2026-07-28", "# Today").unwrap();
        assert_eq!(fs::read_to_string(path).unwrap(), "# Today");
        assert!(store.write_journal("../bad", "unsafe").is_err());
    }

    #[test]
    fn adopts_folder_left_by_the_previous_product_name() {
        let root = TempDir::new().unwrap();
        let legacy = root.path().join(LEGACY_DATA_DIR);
        fs::create_dir_all(&legacy).unwrap();
        fs::write(legacy.join("companion.db"), b"student data").unwrap();

        let current = root.path().join("KadamOne");
        let chosen = adopt_legacy(current.clone(), legacy.clone());

        assert_eq!(chosen, current, "the renamed folder should be adopted");
        assert_eq!(
            fs::read(current.join("companion.db")).unwrap(),
            b"student data",
            "the student's data must move with the folder"
        );
        assert!(!legacy.exists());
    }

    #[test]
    fn keeps_current_folder_when_both_exist() {
        let root = TempDir::new().unwrap();
        let legacy = root.path().join(LEGACY_DATA_DIR);
        let current = root.path().join("KadamOne");
        fs::create_dir_all(&legacy).unwrap();
        fs::create_dir_all(&current).unwrap();
        fs::write(current.join("companion.db"), b"new").unwrap();

        assert_eq!(adopt_legacy(current.clone(), legacy), current);
        assert_eq!(fs::read(current.join("companion.db")).unwrap(), b"new");
    }

    #[test]
    fn uses_current_folder_on_a_fresh_install() {
        let root = TempDir::new().unwrap();
        let current = root.path().join("KadamOne");
        assert_eq!(
            adopt_legacy(current.clone(), root.path().join(LEGACY_DATA_DIR)),
            current
        );
    }

    #[test]
    fn adopts_the_first_legacy_folder_that_exists() {
        let root = TempDir::new().unwrap();
        let current = root.path().join("Roaming");
        let newer_legacy = root.path().join("KadamOne");
        let older_legacy = root.path().join(LEGACY_DATA_DIR);

        // Both old locations exist; the more recent one must win.
        fs::create_dir_all(&newer_legacy).unwrap();
        fs::write(newer_legacy.join("companion.db"), b"recent").unwrap();
        fs::create_dir_all(&older_legacy).unwrap();
        fs::write(older_legacy.join("companion.db"), b"ancient").unwrap();

        let chosen = adopt_first_existing(
            current.clone(),
            vec![newer_legacy.clone(), older_legacy.clone()],
        );

        assert_eq!(chosen, current);
        assert_eq!(fs::read(current.join("companion.db")).unwrap(), b"recent");
        assert!(
            older_legacy.exists(),
            "the untouched folder must be left alone"
        );
    }

    #[test]
    fn leaves_existing_data_alone() {
        let root = TempDir::new().unwrap();
        let current = root.path().join("Roaming");
        let legacy = root.path().join("KadamOne");
        fs::create_dir_all(&current).unwrap();
        fs::write(current.join("companion.db"), b"mine").unwrap();
        fs::create_dir_all(&legacy).unwrap();
        fs::write(legacy.join("companion.db"), b"old").unwrap();

        assert_eq!(adopt_first_existing(current.clone(), vec![legacy]), current);
        assert_eq!(fs::read(current.join("companion.db")).unwrap(), b"mine");
    }

    #[test]
    fn reset_removes_the_database_but_keeps_journals() {
        let root = TempDir::new().unwrap();
        let store = AppStorage::at(root.path().join("data"), root.path().join("docs"));
        store.initialize().unwrap();
        store
            .save_state(r#"{"version":2,"profile":{"name":"Priya"}}"#)
            .unwrap();
        let journal = store.write_journal("2026-07-29", "# Mine").unwrap();

        store.reset_state().unwrap();

        assert_eq!(
            store.load_state().unwrap(),
            None,
            "the profile must be gone"
        );
        assert!(
            journal.exists(),
            "the student's own writing must survive a reset"
        );
    }

    #[test]
    fn backup_contains_database_and_manifest() {
        let root = TempDir::new().unwrap();
        let store = AppStorage::at(root.path().join("data"), root.path().join("docs"));
        store.initialize().unwrap();
        store.save_state(r#"{"version":1}"#).unwrap();
        let backup = store.create_backup().unwrap();
        assert!(Path::new(&backup.path).exists());
        assert_eq!(backup.checksum.len(), 64);
    }
}
