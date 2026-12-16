#define MyAppName "Pirulito - Condominio Carpe Diem"
#define MyAppShortName "Pirulito"
#define MyAppVersion "1.0.0"
#define MyAppPublisher "Nillnex"
#define MyAppUrl "http://169.58.178.228:8080/"

[Setup]
AppId={{8D6D8C2B-4E91-4B5E-9A55-7F4A1E9C2026}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppVerName={#MyAppName} {#MyAppVersion}
AppPublisher={#MyAppPublisher}
DefaultDirName=C:\pirulito
DisableDirPage=no
DefaultGroupName={#MyAppShortName}
AllowNoIcons=yes
PrivilegesRequired=lowest
OutputDir=.
OutputBaseFilename=Pirulito-Instalador
SetupIconFile=..\pirulito.ico
UninstallDisplayIcon={app}\pirulito.ico
UninstallDisplayName={#MyAppName} ({#MyAppPublisher})
WizardStyle=modern
WizardImageFile=wizard-side.bmp
WizardSmallImageFile=wizard-small.bmp
InfoBeforeFile=sobre-o-jogo.txt
Compression=lzma
SolidCompression=yes
DisableProgramGroupPage=yes

[Languages]
Name: "brazilianportuguese"; MessagesFile: "compiler:Languages\BrazilianPortuguese.isl"

[Tasks]
Name: "desktopicon"; Description: "Criar atalho na Área de Trabalho"; GroupDescription: "Atalhos adicionais:"; Flags: checkedonce

[Files]
Source: "..\pirulito.ico"; DestDir: "{app}"; Flags: ignoreversion
Source: "sobre-o-jogo.txt"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{app}\{#MyAppShortName}"; Filename: "{code:GetBrowserExe}"; Parameters: "{code:GetBrowserArgs}"; WorkingDir: "{app}"; IconFilename: "{app}\pirulito.ico"; Comment: "{#MyAppName} - Desenvolvido por {#MyAppPublisher}"
Name: "{group}\{#MyAppShortName}"; Filename: "{code:GetBrowserExe}"; Parameters: "{code:GetBrowserArgs}"; WorkingDir: "{app}"; IconFilename: "{app}\pirulito.ico"; Comment: "{#MyAppName} - Desenvolvido por {#MyAppPublisher}"
Name: "{group}\Desinstalar {#MyAppShortName}"; Filename: "{uninstallexe}"; IconFilename: "{app}\pirulito.ico"
Name: "{autodesktop}\{#MyAppShortName}"; Filename: "{code:GetBrowserExe}"; Parameters: "{code:GetBrowserArgs}"; WorkingDir: "{app}"; IconFilename: "{app}\pirulito.ico"; Tasks: desktopicon; Comment: "{#MyAppName} - Desenvolvido por {#MyAppPublisher}"

[UninstallDelete]
Type: filesandordirs; Name: "{app}\profile"

[Run]
Filename: "{code:GetBrowserExe}"; Parameters: "{code:GetBrowserArgs}"; Description: "Abrir o jogo {#MyAppShortName} agora"; Flags: nowait postinstall skipifsilent

[Code]
function FindChromiumBrowser(): String;
var
  Candidates: array[0..4] of String;
  I: Integer;
begin
  Candidates[0] := ExpandConstant('{pf32}\Microsoft\Edge\Application\msedge.exe');
  Candidates[1] := ExpandConstant('{pf64}\Microsoft\Edge\Application\msedge.exe');
  Candidates[2] := ExpandConstant('{pf64}\Google\Chrome\Application\chrome.exe');
  Candidates[3] := ExpandConstant('{pf32}\Google\Chrome\Application\chrome.exe');
  Candidates[4] := ExpandConstant('{localappdata}\Google\Chrome\Application\chrome.exe');

  for I := 0 to 4 do
  begin
    if FileExists(Candidates[I]) then
    begin
      Result := Candidates[I];
      Exit;
    end;
  end;

  Result := '';
end;

function GetBrowserExe(Param: String): String;
var
  Browser: String;
begin
  Browser := FindChromiumBrowser();
  if Browser <> '' then
    Result := Browser
  else
    Result := ExpandConstant('{win}\explorer.exe');
end;

function GetBrowserArgs(Param: String): String;
var
  Browser: String;
begin
  Browser := FindChromiumBrowser();
  if Browser <> '' then
    Result := '--app={#MyAppUrl} --user-data-dir="' + ExpandConstant('{app}\profile') + '" --window-size=1280,760 --start-maximized --autoplay-policy=no-user-gesture-required --disable-features=TranslateUI'
  else
    Result := '{#MyAppUrl}';
end;

function InitializeSetup(): Boolean;
var
  UninstallerPath: String;
  ResultCode: Integer;
  Answer: Integer;
begin
  Result := True;
  UninstallerPath := 'C:\pirulito\unins000.exe';

  if FileExists(UninstallerPath) then
  begin
    Answer := MsgBox(
      'O jogo Pirulito - Condomínio Carpe Diem (Nillnex) já está instalado em C:\pirulito\.' + #13#10 + #13#10 +
      '• Clique em SIM para REMOVER (desinstalar) o jogo agora.' + #13#10 +
      '• Clique em NÃO para REINSTALAR / ATUALIZAR o jogo.' + #13#10 +
      '• Clique em CANCELAR para sair.',
      mbConfirmation,
      MB_YESNOCANCEL
    );

    if Answer = IDYES then
    begin
      Exec(UninstallerPath, '', '', SW_SHOW, ewWaitUntilTerminated, ResultCode);
      Result := False;
    end
    else if Answer = IDCANCEL then
    begin
      Result := False;
    end;
  end;
end;
