#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use std::{error::Error, fs, path::Path};
use tauri::{Manager, WebviewUrl, WebviewWindowBuilder};

const BASE: &str = "https://github.com/Vendicated/Vencord/releases/download/devbuild";
const MODS: &str = include_str!("mods.js");

/// Pobiera najnowszy plik Vencorda; bez internetu używa kopii z cache.
fn asset(dir: &Path, name: &str) -> Result<String, Box<dyn Error>> {
    let path = dir.join(name);
    let fresh = ureq::get(&format!("{BASE}/{name}"))
        .timeout(std::time::Duration::from_secs(20))
        .call()
        .ok()
        .and_then(|r| r.into_string().ok());
    match fresh {
        Some(text) => {
            fs::write(&path, &text)?;
            Ok(text)
        }
        None => Ok(fs::read_to_string(path)?),
    }
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let dir = app.path().app_data_dir()?;
            fs::create_dir_all(&dir)?;
            let js = asset(&dir, "browser.js")?;
            let css = serde_json::to_string(&asset(&dir, "browser.css")?)?;
            let script = format!(
                r#"if (window === window.top && location.hostname.endsWith("discord.com")) {{
{MODS}
{js}
;document.addEventListener("DOMContentLoaded", () => {{
  const s = document.createElement("style");
  s.textContent = {css};
  document.head.append(s);
}});
}}"#
            );
            let url = WebviewUrl::External("https://discord.com/app".parse()?);
            WebviewWindowBuilder::new(app, "main", url)
                .title("MyCord")
                .inner_size(1280.0, 800.0)
                // Mniej procesów i mniejszy cache (działa tylko w WebView2 na Windows)
                .additional_browser_args("--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection --process-per-site --disk-cache-size=104857600")
                .initialization_script(&script)
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("nie udało się uruchomić MyCord");
}
