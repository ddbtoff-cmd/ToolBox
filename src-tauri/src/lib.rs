use std::fs;
use std::path::PathBuf;
use std::process::Command;
use std::io::Write;
use tauri_plugin_dialog::{DialogExt, FilePath};
use base64::{Engine as _, engine::general_purpose::STANDARD as BASE64};

fn get_exe_dir() -> Result<PathBuf, String> {
    let exe_path = std::env::current_exe().map_err(|e| e.to_string())?;
    exe_path.parent().map(|p| p.to_path_buf())
        .ok_or_else(|| "Не удалось определить папку".to_string())
}

fn get_manifest_path() -> Result<PathBuf, String> {
    Ok(get_exe_dir()?.join("manifest.json"))
}

fn get_log_path() -> Result<PathBuf, String> {
    Ok(get_exe_dir()?.join("toolbox.log"))
}

fn append_log(message: &str) {
    if let Ok(log_path) = get_log_path() {
        let now = chrono_now();
        let line = format!("[{}] {}\n", now, message);
        if let Ok(mut f) = fs::OpenOptions::new().create(true).append(true).open(&log_path) {
            let _ = f.write_all(line.as_bytes());
        }
    }
}

fn chrono_now() -> String {
    use std::time::SystemTime;
    let now = SystemTime::now()
        .duration_since(SystemTime::UNIX_EPOCH)
        .unwrap_or_default()
        .as_secs();
    let days = now / 86400;
    let time_of_day = now % 86400;
    let hours = time_of_day / 3600;
    let minutes = (time_of_day % 3600) / 60;
    let seconds = time_of_day % 60;
    let mut year = 1970i32;
    let mut remaining_days = days as i32;
    loop {
        let days_in_year = if is_leap_year(year) { 366 } else { 365 };
        if remaining_days < days_in_year { break; }
        remaining_days -= days_in_year;
        year += 1;
    }
    let mut month = 1i32;
    let days_in_months = [31, if is_leap_year(year) { 29 } else { 28 }, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    for &dim in &days_in_months {
        if remaining_days < dim { break; }
        remaining_days -= dim;
        month += 1;
    }
    let day = remaining_days + 1;
    format!("{:04}-{:02}-{:02} {:02}:{:02}:{:02}", year, month, day, hours, minutes, seconds)
}

fn is_leap_year(year: i32) -> bool {
    (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0)
}

#[tauri::command]
fn load_manifest() -> Result<String, String> {
    let path = get_manifest_path()?;
    if !path.exists() { return Ok(r#"{"apps":[],"categories":[]}"#.to_string()); }
    fs::read_to_string(path).map_err(|e| e.to_string())
}

#[tauri::command]
fn save_manifest(data: String) -> Result<(), String> {
    let path = get_manifest_path()?;
    fs::write(path, data).map_err(|e| e.to_string())
}

#[tauri::command]
fn launch_executable(relative_path: String) -> Result<(), String> {
    let exe_dir = get_exe_dir()?;
    let clean = relative_path.trim_start_matches("./").trim_start_matches(".\\");
    let full = exe_dir.join(clean);
    if !full.exists() {
        let msg = format!("LAUNCH_FAIL: {} - файл не найден", clean);
        append_log(&msg);
        return Err(msg);
    }
    append_log(&format!("LAUNCH: {}", clean));
    Command::new(&full).current_dir(full.parent().unwrap_or(&exe_dir))
        .spawn().map_err(|e| format!("Ошибка запуска: {}", e))?;
    Ok(())
}

#[tauri::command]
fn launch_executable_as_admin(relative_path: String) -> Result<(), String> {
    let exe_dir = get_exe_dir()?;
    let clean = relative_path.trim_start_matches("./").trim_start_matches(".\\");
    let full = exe_dir.join(clean);
    if !full.exists() {
        let msg = format!("LAUNCH_ADMIN_FAIL: {} - файл не найден", clean);
        append_log(&msg);
        return Err(msg);
    }
    append_log(&format!("LAUNCH_ADMIN: {}", clean));
    let full_str = full.to_string_lossy().replace('\\', "/");
    let ps_cmd = format!("Start-Process -FilePath '{}' -Verb RunAs", full_str);
    Command::new("powershell").args(["-Command", &ps_cmd])
        .spawn().map_err(|e| format!("Ошибка запуска от админа: {}", e))?;
    Ok(())
}

#[tauri::command]
async fn pick_exe_file(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let exe_dir = get_exe_dir()?;
    let file_path = app.dialog().file().set_directory(&exe_dir)
        .add_filter("Исполняемые файлы", &["exe", "bat", "cmd"])
        .blocking_pick_file();
    match file_path {
        Some(FilePath::Path(p)) => Ok(Some(p.to_string_lossy().to_string())),
        Some(FilePath::Url(_)) => Err("URL не поддерживается".to_string()),
        None => Ok(None),
    }
}

#[tauri::command]
async fn pick_folder(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let exe_dir = get_exe_dir()?;
    let folder_path = app.dialog().file()
        .set_directory(&exe_dir)
        .blocking_pick_folder();
    match folder_path {
        Some(FilePath::Path(p)) => Ok(Some(p.to_string_lossy().to_string())),
        Some(FilePath::Url(_)) => Err("URL не поддерживается".to_string()),
        None => Ok(None),
    }
}

#[tauri::command]
fn copy_exe_to_apps(source_path: String, app_id: String, app_name: String) -> Result<String, String> {
    let exe_dir = get_exe_dir()?;
    let app_dir = exe_dir.join("apps").join(&app_id);
    // При замене файла/папки: полностью очищаем старое содержимое
    if app_dir.exists() {
        fs::remove_dir_all(&app_dir).map_err(|e| format!("Ошибка очистки старой папки: {}", e))?;
        append_log(&format!("REPLACE: очищена apps/{}/", app_id));
    }
    fs::create_dir_all(&app_dir).map_err(|e| e.to_string())?;
    
    let source = PathBuf::from(&source_path);
    let is_folder = source.is_dir();
    
    if is_folder {
        // Копируем папку целиком
        copy_dir_recursive(&source, &app_dir).map_err(|e| format!("Ошибка копирования папки: {}", e))?;
        append_log(&format!("COPY_FOLDER: {} -> apps/{}/", app_name, app_id));
        // Возвращаем путь к папке (заканчивается на /)
        Ok(format!("./apps/{}/", app_id))
    } else {
        // Копируем только файл
        let file_name = source.file_name().map(|n| n.to_string_lossy().to_string())
            .unwrap_or_else(|| format!("{}.exe", app_id));
        let dest = app_dir.join(&file_name);
        fs::copy(&source, &dest).map_err(|e| format!("Ошибка копирования: {}", e))?;
        append_log(&format!("COPY_FILE: {} -> apps/{}/{}", app_name, app_id, file_name));
        Ok(format!("./apps/{}/{}", app_id, file_name))
    }
}

fn copy_dir_recursive(src: &PathBuf, dst: &PathBuf) -> std::io::Result<()> {
    fs::create_dir_all(dst)?;
    for entry in fs::read_dir(src)? {
        let entry = entry?;
        let src_path = entry.path();
        let dst_path = dst.join(entry.file_name());
        if src_path.is_dir() {
            copy_dir_recursive(&src_path, &dst_path)?;
        } else {
            fs::copy(&src_path, &dst_path)?;
        }
    }
    Ok(())
}

#[tauri::command]
fn delete_app_directory(relative_path: String) -> Result<(), String> {
    let exe_dir = get_exe_dir()?;
    let clean = relative_path
        .trim_start_matches("./")
        .trim_start_matches(".\\")
        .trim_end_matches('/')
        .trim_end_matches('\\');

    // Разбираем путь: ожидаем формат "apps/<uuid>" или "apps/<uuid>/file.exe"
    let mut parts: Vec<&str> = clean.split('/').collect();
    if parts.len() < 2 || parts[0] != "apps" {
        // Пробуем с обратным слэшем (Windows)
        parts = clean.split('\\').collect();
    }
    if parts.len() < 2 || parts[0] != "apps" {
        let msg = format!("DELETE_FAIL: неверный путь '{}'", relative_path);
        append_log(&msg);
        return Err(msg);
    }

    let app_id = parts[1];
    // Защита: app_id должен быть валидным UUID-подобным идентификатором
    if app_id.is_empty() || app_id.contains("..") || app_id.contains('/') || app_id.contains('\\') {
        let msg = format!("DELETE_FAIL: опасный app_id '{}'", app_id);
        append_log(&msg);
        return Err(msg);
    }

    let app_dir = exe_dir.join("apps").join(app_id);
    let apps_prefix = exe_dir.join("apps");

    // Двойная проверка: папка должна быть ВНУТРИ apps/, не совпадать с ней
    if app_dir == apps_prefix {
        let msg = "DELETE_FAIL: попытка удалить саму папку apps/";
        append_log(msg);
        return Err(msg.to_string());
    }
    if !app_dir.starts_with(&apps_prefix) {
        let msg = format!("DELETE_FAIL: папка вне ./apps/: {}", app_dir.display());
        append_log(&msg);
        return Err(msg);
    }
    if !app_dir.exists() {
        append_log(&format!("DELETE_SKIP: {} не существует", app_id));
        return Ok(());
    }

    append_log(&format!("DELETE_FOLDER: apps/{}/", app_id));
    fs::remove_dir_all(&app_dir).map_err(|e| format!("Ошибка удаления: {}", e))?;
    Ok(())
}

#[tauri::command]
fn check_file_exists(relative_path: String) -> bool {
    let exe_dir = match get_exe_dir() {
        Ok(d) => d,
        Err(_) => return false,
    };
    let clean = relative_path.trim_start_matches("./").trim_start_matches(".\\");
    let full = exe_dir.join(clean);
    
    // Проверяем существование (работает и для файлов, и для папок)
    if !full.exists() {
        return false;
    }
    
    // Если это файл — проверяем, что он действительно файл
    if !relative_path.ends_with("/") && full.is_file() {
        return true;
    }
    
    // Если это папка — проверяем, что она действительно папка
    if relative_path.ends_with("/") && full.is_dir() {
        return true;
    }
    
    false
}

#[tauri::command]
fn get_file_size(relative_path: String) -> u64 {
    let exe_dir = match get_exe_dir() {
        Ok(d) => d,
        Err(_) => return 0,
    };
    let clean = relative_path.trim_start_matches("./").trim_start_matches(".\\");
    fs::metadata(exe_dir.join(clean)).map(|m| m.len()).unwrap_or(0)
}

#[tauri::command]
async fn pick_and_copy_icon(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let exe_dir = get_exe_dir()?;
    let icons_dir = exe_dir.join("assets").join("icons");
    fs::create_dir_all(&icons_dir).map_err(|e| e.to_string())?;
    let file_path = app.dialog().file()
        .add_filter("Изображения", &["png", "jpg", "jpeg", "webp", "ico", "svg", "gif"])
        .blocking_pick_file();
    match file_path {
        Some(FilePath::Path(p)) => {
            let ext = p.extension().map(|e| e.to_string_lossy().to_lowercase()).unwrap_or_else(|| "png".to_string());
            let unique = format!("icon_{}.{}", uuid::Uuid::new_v4(), ext);
            let dest = icons_dir.join(&unique);
            fs::copy(&p, &dest).map_err(|e| e.to_string())?;
            let bytes = fs::read(&dest).map_err(|e| e.to_string())?;
            let mime = match ext.as_str() {
                "jpg" | "jpeg" => "image/jpeg", "png" => "image/png",
                "webp" => "image/webp", "ico" => "image/x-icon",
                "svg" => "image/svg+xml", "gif" => "image/gif",
                _ => "image/png",
            };
            Ok(Some(format!("data:{};base64,{}", mime, BASE64.encode(&bytes))))
        }
        Some(FilePath::Url(_)) => Err("URL не поддерживается".to_string()),
        None => Ok(None),
    }
}

#[tauri::command]
fn get_log() -> String {
    match get_log_path() {
        Ok(p) => {
            if !p.exists() { return String::new(); }
            fs::read_to_string(&p).unwrap_or_else(|_| String::new())
        }
        Err(_) => String::new(),
    }
}

#[tauri::command]
fn clear_log() -> Result<(), String> {
    match get_log_path() {
        Ok(p) => {
            fs::write(&p, "").map_err(|e| e.to_string())?;
            Ok(())
        }
        Err(e) => Err(e),
    }
}


#[tauri::command]
fn open_folder(relative_path: String) -> Result<(), String> {
    let exe_dir = get_exe_dir()?;
    let clean = relative_path.trim_start_matches("./").trim_start_matches(".\\");
    let full = exe_dir.join(clean);
    if !full.exists() {
        let msg = format!("OPEN_FOLDER_FAIL: {} - папка не найдена", clean);
        append_log(&msg);
        return Err(msg);
    }
    append_log(&format!("OPEN_FOLDER: {}", clean));
    
    // Используем cmd /c start для открытия папки
    let full_str = full.to_string_lossy().to_string();
    Command::new("cmd")
        .args(["/C", "start", "", &full_str])
        .spawn()
        .map_err(|e| format!("Ошибка открытия папки: {}", e))?;
    
    Ok(())
}

#[tauri::command]
fn open_url(url: String) -> Result<(), String> {
    if !url.starts_with("http://") && !url.starts_with("https://") {
        return Err("Некорректный URL".to_string());
    }
    append_log(&format!("OPEN_URL: {}", url));
    let safe = url.replace('\'',  "''");
    Command::new("powershell").args(["-Command", &format!("Start-Process '{}'", safe)])
        .spawn().map_err(|e| format!("Ошибка открытия ссылки: {}", e))?;
    Ok(())
}

#[tauri::command]
fn save_text_file(app: tauri::AppHandle, default_name: String, content: String) -> Result<bool, String> {
    let fp = app.dialog().file()
        .set_file_name(&default_name)
        .add_filter("JSON", &["json"])
        .blocking_save_file();
    match fp {
        Some(FilePath::Path(p)) => {
            fs::write(&p, content).map_err(|e| e.to_string())?;
            append_log(&format!("EXPORT_STRUCTURE: {}", p.display()));
            Ok(true)
        }
        _ => Ok(false),
    }
}

#[tauri::command]
fn load_text_file(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let fp = app.dialog().file()
        .add_filter("JSON", &["json"])
        .blocking_pick_file();
    match fp {
        Some(FilePath::Path(p)) => {
            let s = fs::read_to_string(&p).map_err(|e| e.to_string())?;
            append_log(&format!("IMPORT_STRUCTURE: {}", p.display()));
            Ok(Some(s))
        }
        _ => Ok(None),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    append_log("=== ToolBox запущен ===");
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            load_manifest, save_manifest, launch_executable, launch_executable_as_admin,
            pick_exe_file, pick_folder, copy_exe_to_apps, delete_app_directory,
            check_file_exists, get_file_size, pick_and_copy_icon, open_folder,
            get_log, clear_log, open_url, save_text_file, load_text_file,
        ])
        .run(tauri::generate_context!())
        .expect("Ошибка запуска Tauri");
}
