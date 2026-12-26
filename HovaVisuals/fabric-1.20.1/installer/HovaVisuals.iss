#define MyAppName "Hova Visuals"
#define MyAppVersion "0.2.0"
#define MyJarName "hova-visuals-0.2.0.jar"

[Setup]
AppId={{A8C4B731-7D35-4B9D-9F3B-4A2E3A0D1C11}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher=LINE TEAM
DefaultDirName={userappdata}\.minecraft
DisableProgramGroupPage=yes
Uninstallable=no
OutputDir=..\dist
OutputBaseFilename=Hova-Visuals-Installer
WizardStyle=modern
PrivilegesRequired=lowest
ArchitecturesInstallIn64BitMode=x64
Compression=lzma2
SolidCompression=yes

[Dirs]
Name: "{app}\mods"

[Files]
Source: "..\build\libs\{#MyJarName}"; DestDir: "{app}\mods"; Flags: ignoreversion
Source: "..\deps\fabric-api-0.92.2+1.20.1.jar"; DestDir: "{app}\mods"; Flags: ignoreversion

[Messages]
SelectDirDesc=Choose your Minecraft game directory. The default is your standard .minecraft folder.
SelectDirLabel3=Hova Visuals and Fabric API will be installed into the mods subfolder.

[Code]
function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;
  if CurPageID = wpSelectDir then
  begin
    if not DirExists(ExpandConstant('{app}')) then
    begin
      MsgBox('The selected Minecraft folder does not exist. Please select an existing Minecraft game folder.', mbError, MB_OK);
      Result := False;
    end;
  end;
end;
