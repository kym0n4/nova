; NovaLauncher / LINE TEAM — branded NSIS installer.
; electron-builder provides the directory, install progress, shortcuts and uninstall pages.

!macro customHeader
  !define MUI_ABORTWARNING
  !define MUI_WELCOMEPAGE_TITLE "Добро пожаловать в NovaLauncher"
  !define MUI_WELCOMEPAGE_TEXT "ТВОЙ МИР. ТВОИ ПРАВИЛА.$\r$\n$\r$\nNovaLauncher объединяет запуск Minecraft, управление версиями, модами и визуалами в одном месте.$\r$\n$\r$\nНажми «Далее», чтобы установить NovaLauncher. Установка займёт всего пару минут."
  !define MUI_FINISHPAGE_TITLE "Nova готова к запуску"
  !define MUI_FINISHPAGE_TEXT "Установка завершена.$\r$\n$\r$\nNovaLauncher установлен и готов помочь тебе настроить Minecraft."
  !define MUI_FINISHPAGE_RUN "$INSTDIR\NovaLauncher.exe"
  !define MUI_FINISHPAGE_RUN_TEXT "Запустить NovaLauncher сейчас"
  !define MUI_FINISHPAGE_LINK "СОЗДАНО LINE TEAM"
  !define MUI_FINISHPAGE_LINK_LOCATION "https://github.com/kym0n4/nova"
!macroend

!macro customWelcomePage
  !insertmacro MUI_PAGE_WELCOME
!macroend
