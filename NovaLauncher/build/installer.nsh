; NovaLauncher / LINE TEAM — branded Windows setup wizard.
; The artwork is supplied by installerHeader.bmp and installerSidebar.bmp.
; electron-builder keeps the native install-directory, progress and shortcut handling.

!macro customHeader
  !define MUI_ABORTWARNING

  ; Welcome screen
  !define MUI_WELCOMEPAGE_TITLE "Добро пожаловать в NovaLauncher"
  !define MUI_WELCOMEPAGE_TEXT "ТВОЙ МИР. ТВОИ ПРАВИЛА.$\r$\n$\r$\nNovaLauncher — твой центр управления Minecraft: запускай игру, выбирай версии, устанавливай моды и настраивай визуалы в одном месте.$\r$\n$\r$\nМастер установки проведёт тебя через несколько простых шагов.$\r$\n$\r$\nНажми «Далее», чтобы продолжить."

  ; Installation folder screen
  !define MUI_DIRECTORYPAGE_TEXT_TOP "Выбери папку, в которую будет установлен NovaLauncher. Для продолжения нажми «Установить»."
  !define MUI_DIRECTORYPAGE_TEXT_DESTINATION "Папка установки NovaLauncher:"

  ; Installation progress screen
  !define MUI_INSTFILESPAGE_FINISHHEADER_TEXT "Установка NovaLauncher завершена"
  !define MUI_INSTFILESPAGE_FINISHHEADER_SUBTEXT "Nova уже почти готова к запуску."

  ; Finish screen
  !define MUI_FINISHPAGE_TITLE "Nova готова к запуску"
  !define MUI_FINISHPAGE_TEXT "Установка успешно завершена.$\r$\n$\r$\nNovaLauncher установлен на твой компьютер. Запусти его и создай свой игровой мир.$\r$\n$\r$\nДобро пожаловать в Nova!"
  !define MUI_FINISHPAGE_RUN "$INSTDIR\NovaLauncher.exe"
  !define MUI_FINISHPAGE_RUN_TEXT "Запустить NovaLauncher сейчас"
  !define MUI_FINISHPAGE_LINK "СОЗДАНО LINE TEAM"
  !define MUI_FINISHPAGE_LINK_LOCATION "https://github.com/kym0n4/nova"
!macroend

!macro customWelcomePage
  !insertmacro MUI_PAGE_WELCOME
!macroend
