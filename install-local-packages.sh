#!/usr/bin/env bash

# This script copies the local typst-packages into the operating system's Typst local package directory.
# This makes `@local/...` packages available globally to `typst compile`.

# Typst local packages are generally stored in:
# Linux: ~/.local/share/typst/packages/local
# macOS: ~/Library/Application Support/typst/packages/local
# Windows: %LocalAppData%\typst\packages\local

OS_TYPST_LOCAL_DIR=""

if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    OS_TYPST_LOCAL_DIR="$HOME/.local/share/typst/packages/local"
elif [[ "$OSTYPE" == "darwin"* ]]; then
    OS_TYPST_LOCAL_DIR="$HOME/Library/Application Support/typst/packages/local"
elif [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]]; then
    # Assuming standard mingw/msys bash on windows
    OS_TYPST_LOCAL_DIR="$LOCALAPPDATA/typst/packages/local"
else
    echo "Unsupported OS: $OSTYPE"
    exit 1
fi

echo "Installing local packages to $OS_TYPST_LOCAL_DIR"

mkdir -p "$OS_TYPST_LOCAL_DIR"
cp -r typst-packages/local/* "$OS_TYPST_LOCAL_DIR/"

echo "Done!"
