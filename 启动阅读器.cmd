@echo off
chcp 65001 >nul
pushd "%~dp0"
set "READER_NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
echo 阅读器地址：http://127.0.0.1:4173
echo 请保留此窗口，按 Ctrl+C 可停止服务。
if exist "%READER_NODE%" (
  "%READER_NODE%" server.mjs
) else (
  node server.mjs
)
popd
pause
