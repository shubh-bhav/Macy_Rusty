[Setup]
AppName=MacRust Desk
AppVersion=0.1.0
AppPublisher=MacRust Desk
DefaultDirName={autopf}\MacRust Desk
DefaultGroupName=MacRust Desk
PrivilegesRequired=lowest
OutputDir=dist
OutputBaseFilename=MacRust-Desk-Setup
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
UninstallDisplayName=MacRust Desk (Windows 10 Companion)

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; GroupDescription: "Additional shortcuts:"; Flags: unchecked

[Files]
Source: "target\release\macrust-desk.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "STOP-MACRUST.bat"; DestDir: "{app}"; Flags: ignoreversion
Source: "README-FIRST.txt"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\MacRust Desk"; Filename: "{app}\macrust-desk.exe"
Name: "{group}\Stop MacRust Desk"; Filename: "{app}\STOP-MACRUST.bat"
Name: "{group}\Read Me First"; Filename: "{app}\README-FIRST.txt"
Name: "{autodesktop}\MacRust Desk"; Filename: "{app}\macrust-desk.exe"; Tasks: desktopicon

[Run]
Filename: "{app}\macrust-desk.exe"; Description: "Launch MacRust Desk now"; Flags: nowait postinstall skipifsilent
