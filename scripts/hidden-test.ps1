<#
  Prueba la app empaquetada en un ESCRITORIO OCULTO de Windows (no aparece ninguna ventana).
  Uso:  powershell -ExecutionPolicy Bypass -File scripts\hidden-test.ps1 [-Exe <ruta>] [-Port 9333]
  Requiere haber generado antes la app:  npm run build:dir  (o npm run build)
#>
param(
  [string]$Exe = '',
  [int]$Port = 9333
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot

if (-not $Exe) {
  $found = Get-ChildItem -Path (Join-Path $root 'release') -Recurse -Filter 'FluentFast.exe' -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -match 'win-unpacked' } |
    Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if (-not $found) { throw 'No se encontró release\...\win-unpacked\FluentFast.exe. Ejecuta: npm run build:dir' }
  $Exe = $found.FullName
}

Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class HiddenDesktop {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
  public struct STARTUPINFO {
    public int cb; public string lpReserved; public string lpDesktop; public string lpTitle;
    public int dwX, dwY, dwXSize, dwYSize, dwXCountChars, dwYCountChars, dwFillAttribute, dwFlags;
    public short wShowWindow, cbReserved2;
    public IntPtr lpReserved2, hStdInput, hStdOutput, hStdError;
  }
  [StructLayout(LayoutKind.Sequential)]
  public struct PROCESS_INFORMATION { public IntPtr hProcess, hThread; public int dwProcessId, dwThreadId; }

  [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  public static extern IntPtr CreateDesktop(string name, string device, IntPtr devmode, int flags, uint access, IntPtr sa);
  [DllImport("user32.dll")] public static extern bool CloseDesktop(IntPtr h);
  [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  public static extern bool CreateProcess(string app, string cmd, IntPtr pa, IntPtr ta, bool inherit, uint flags,
    IntPtr env, string cwd, ref STARTUPINFO si, out PROCESS_INFORMATION pi);
  [DllImport("kernel32.dll")] public static extern bool CloseHandle(IntPtr h);

  public static int Launch(string desktop, string exe, string args, string cwd, out IntPtr desktopHandle) {
    desktopHandle = CreateDesktop(desktop, null, IntPtr.Zero, 0, 0x10000000, IntPtr.Zero);
    if (desktopHandle == IntPtr.Zero) throw new Exception("CreateDesktop falló: " + Marshal.GetLastWin32Error());
    STARTUPINFO si = new STARTUPINFO();
    si.cb = Marshal.SizeOf(typeof(STARTUPINFO));
    si.lpDesktop = "winsta0\\" + desktop;
    PROCESS_INFORMATION pi;
    string cmd = "\"" + exe + "\" " + args;
    if (!CreateProcess(null, cmd, IntPtr.Zero, IntPtr.Zero, false, 0, IntPtr.Zero, cwd, ref si, out pi))
      throw new Exception("CreateProcess falló: " + Marshal.GetLastWin32Error());
    CloseHandle(pi.hThread); CloseHandle(pi.hProcess);
    return pi.dwProcessId;
  }
}
'@

$userData = Join-Path ([IO.Path]::GetTempPath()) ("fluentfast-test-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
$desktopName = 'ff_hidden_' + (Get-Random -Maximum 99999)
$hDesktop = [IntPtr]::Zero
$appPid = 0
$exit = 1

try {
  $args = "--remote-debugging-port=$Port --user-data-dir=`"$userData`" --disable-gpu --no-updates"
  $appPid = [HiddenDesktop]::Launch($desktopName, $Exe, $args, (Split-Path -Parent $Exe), [ref]$hDesktop)
  Write-Host "App lanzada en el escritorio oculto '$desktopName' (PID $appPid). Ninguna ventana visible."

  $env:FF_DEBUG_PORT = "$Port"
  $env:FF_SCREENSHOT_DIR = Join-Path $root 'scripts\out'
  node (Join-Path $PSScriptRoot 'probe.mjs')
  $exit = $LASTEXITCODE
}
finally {
  # Solo se cierra el árbol de procesos que lanzó este script.
  if ($appPid -gt 0) { & taskkill /PID $appPid /T /F | Out-Null }
  if ($hDesktop -ne [IntPtr]::Zero) { [void][HiddenDesktop]::CloseDesktop($hDesktop) }
  Start-Sleep -Milliseconds 500
  if (Test-Path $userData) { Remove-Item -Recurse -Force $userData -ErrorAction SilentlyContinue }
}
exit $exit
