; NovaLauncher / LINE TEAM - custom NSIS welcome text.
; The electron-builder assisted installer still supplies the directory,
; installation progress, shortcuts, uninstaller and finish pages.

!macro customHeader
  !define MUI_WELCOMEPAGE_TITLE "Добро пожаловать в NovaLauncher"
  !define MUI_WELCOMEPAGE_TEXT "ТВОЙ МИР НАЧИНАЕТСЯ ЗДЕСЬ.$\r$\n$\r$\nМастер установки LINE TEAM поможет установить NovaLauncher на ваш компьютер.$\r$\nВы сможете выбрать папку установки и создать ярлыки."
  !define MUI_FINISHPAGE_TITLE "Установка завершена"
  !define MUI_FINISHPAGE_TEXT "NovaLauncher успешно установлен. Нажмите «Готово», чтобы закрыть мастер установки."
!macroend

!macro customWelcomePage
  !insertmacro MUI_PAGE_WELCOME
!macroend
