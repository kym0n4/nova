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


; Offer Nova Visuals as a separate, opt-in download after launcher installation.
!macro customInstall
  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "Скачать и установить отдельное приложение Nova Visuals?$\r$\n$\r$\nNova Visuals не входит в состав лаунчера и будет загружено только если ты нажмёшь «Да»." IDNO nova_visuals_done
  DetailPrint "Downloading the optional Nova Visuals installer..."
  nsExec::ExecToLog 'cmd /c curl.exe -fL "https://github.com/kym0n4/nova/releases/download/nova-visuals-latest/Nova-Visuals-Setup-0.1.0.exe" -o "$TEMP\Nova-Visuals-Setup-0.1.0.exe"'
  Pop $0
  IfFileExists "$TEMP\Nova-Visuals-Setup-0.1.0.exe" 0 nova_visuals_download_failed
  ExecWait '"$TEMP\Nova-Visuals-Setup-0.1.0.exe"'
  Delete "$TEMP\Nova-Visuals-Setup-0.1.0.exe"
  Goto nova_visuals_done
  nova_visuals_download_failed:
  MessageBox MB_ICONEXCLAMATION "Не удалось скачать Nova Visuals. Попробуй позже или скачай приложение отдельно со страницы релизов GitHub."
  nova_visuals_done:
!macroend
