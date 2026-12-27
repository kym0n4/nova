; NovaLauncher — branded NSIS wizard in the LINE TEAM visual style.
; electron-builder supplies the custom 150x57 header and 164x314 sidebar bitmaps.

!macro customHeader
  !define MUI_ABORTWARNING

  ; Nova palette: near-black green background, soft text, signature green accents.
  !define MUI_BGCOLOR "080D0A"
  !define MUI_TEXTCOLOR "E8F2E9"
  !define MUI_HEADER_TRANSPARENT_TEXT
  !define MUI_HEADER_TITLE "NovaLauncher"
  !define MUI_HEADER_SUBTITLE "Установка игрового лаунчера"

  ; Welcome screen
  !define MUI_WELCOMEPAGE_TITLE "Добро пожаловать в Nova"
  !define MUI_WELCOMEPAGE_TEXT "ТВОЙ МИР. ТВОИ ПРАВИЛА.$\r$\n$\r$\nNovaLauncher — твой центр управления Minecraft: запускай игру, выбирай версии, устанавливай моды и настраивай визуалы в одном месте.$\r$\n$\r$\nМастер установки проведёт тебя через несколько простых шагов.$\r$\n$\r$\nНажми «Далее», чтобы продолжить."

  ; Installation folder screen
  !define MUI_DIRECTORYPAGE_TEXT_TOP "Выбери папку, в которую будет установлен NovaLauncher. Для продолжения нажми «Установить»."
  !define MUI_DIRECTORYPAGE_TEXT_DESTINATION "Папка установки NovaLauncher:"

  ; Installation progress screen
  !define MUI_INSTFILESPAGE_FINISHHEADER_TEXT "Установка Nova завершена"
  !define MUI_INSTFILESPAGE_FINISHHEADER_SUBTEXT "Твой игровой мир уже близко."

  ; Finish screen
  !define MUI_FINISHPAGE_TITLE "Nova готова к запуску"
  !define MUI_FINISHPAGE_TEXT "Установка успешно завершена.$\r$\n$\r$\nNovaLauncher установлен на твой компьютер. Запусти его и создай свой игровой мир.$\r$\n$\r$\nДобро пожаловать в Nova!"
  !define MUI_FINISHPAGE_RUN "$INSTDIR\NovaLauncher.exe"
  !define MUI_FINISHPAGE_RUN_TEXT "Запустить NovaLauncher сейчас"
  !define MUI_FINISHPAGE_LINK "TELEGRAM — LINE TEAM"
  !define MUI_FINISHPAGE_LINK_LOCATION "https://t.me/LineTeam_Official"
!macroend

!macro customWelcomePage
  !insertmacro MUI_PAGE_WELCOME
!macroend
