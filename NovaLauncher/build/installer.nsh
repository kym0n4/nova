; NovaLauncher — branded NSIS wizard.
; Custom header/sidebar artwork is configured in package.json via BMP assets.

!macro customHeader
  !define MUI_ABORTWARNING

  !define MUI_WELCOMEPAGE_TITLE "Добро пожаловать в Nova"
  !define MUI_WELCOMEPAGE_TEXT "ТВОЙ МИР. ТВОИ ПРАВИЛА.$\r$\n$\r$\nNovaLauncher — твой центр управления Minecraft: запускай игру, выбирай версии, устанавливай моды и управляй игровыми файлами в одном месте.$\r$\n$\r$\nМастер установки проведёт тебя через несколько простых шагов.$\r$\n$\r$\nНажми «Далее», чтобы продолжить."

  !define MUI_DIRECTORYPAGE_TEXT_TOP "Выбери папку, в которую будет установлен NovaLauncher. Для продолжения нажми «Установить»."
  !define MUI_DIRECTORYPAGE_TEXT_DESTINATION "Папка установки NovaLauncher:"

  !define MUI_INSTFILESPAGE_FINISHHEADER_TEXT "Установка Nova завершена"
  !define MUI_INSTFILESPAGE_FINISHHEADER_SUBTEXT "Твой игровой мир уже близко."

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


; No optional Nova Visuals prompt: the installer installs NovaLauncher only.
!macro customInstall
!macroend
