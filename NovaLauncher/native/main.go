package main

import (
	"embed"
	"fmt"
	"io/fs"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"
)

//go:embed assets/*
var embedded embed.FS

func main() {
	base := os.Getenv("LOCALAPPDATA")
	if base == "" {
		base = os.TempDir()
	}
	appDir := filepath.Join(base, "NovaLauncher")
	if err := os.MkdirAll(appDir, 0755); err != nil {
		showError("Не удалось создать папку приложения: " + err.Error())
		return
	}
	files, err := fs.ReadDir(embedded, "assets")
	if err != nil {
		showError("Не удалось прочитать файлы NovaLauncher: " + err.Error())
		return
	}
	for _, file := range files {
		data, err := embedded.ReadFile("assets/" + file.Name())
		if err != nil {
			showError("Ошибка чтения ресурсов: " + err.Error())
			return
		}
		if err := os.WriteFile(filepath.Join(appDir, file.Name()), data, 0644); err != nil {
			showError("Не удалось подготовить интерфейс: " + err.Error())
			return
		}
	}
	page := filepath.Join(appDir, "index.html")
	abs, _ := filepath.Abs(page)
	uri := (&url.URL{Scheme: "file", Path: filepath.ToSlash(abs)}).String()

	candidates := []string{
		filepath.Join(os.Getenv("ProgramFiles(x86)"), "Microsoft", "Edge", "Application", "msedge.exe"),
		filepath.Join(os.Getenv("ProgramFiles"), "Microsoft", "Edge", "Application", "msedge.exe"),
		filepath.Join(os.Getenv("ProgramFiles"), "Google", "Chrome", "Application", "chrome.exe"),
	}
	for _, browser := range candidates {
		if browser == "" {
			continue
		}
		if _, err := os.Stat(browser); err == nil {
			cmd := exec.Command(browser, "--app="+uri)
			cmd.SysProcAttr = &syscall.SysProcAttr{HideWindow: true}
			if err := cmd.Start(); err == nil {
				return
			}
		}
	}
	// Fallback: open the bundled local page with the system's default browser.
	cmd := exec.Command("rundll32", "url.dll,FileProtocolHandler", uri)
	cmd.SysProcAttr = &syscall.SysProcAttr{HideWindow: true}
	if err := cmd.Start(); err != nil {
		showError(fmt.Sprintf("Не удалось открыть NovaLauncher. Установи Microsoft Edge или Google Chrome.\n%s", strings.TrimSpace(err.Error())))
	}
}

func showError(message string) {
	// Fallback is intentionally simple and does not spawn a console window.
	cmd := exec.Command("powershell", "-NoProfile", "-Command", "Add-Type -AssemblyName PresentationFramework; [System.Windows.MessageBox]::Show([string]$args[0], 'NovaLauncher')", message)
	cmd.SysProcAttr = &syscall.SysProcAttr{HideWindow: true}
	_ = cmd.Start()
}
