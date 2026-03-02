# LaTeX Compiler Setup Guide

## Overview
The resume builder now compiles LaTeX code to PDF on the backend. You need to install a LaTeX distribution on your system for this to work.

## Windows Installation (Recommended: MiKTeX)

### Option 1: MiKTeX (Recommended - Smaller & Auto-installs packages)

1. **Download MiKTeX:**
   - Visit: https://miktex.org/download
   - Download the installer for Windows

2. **Install MiKTeX:**
   - Run the installer
   - Choose "Install MiKTeX for all users" (requires admin)
   - Set "Install missing packages on-the-fly" to **Yes**
   - Complete the installation

3. **Verify Installation:**
   ```bash
   pdflatex --version
   ```

4. **Add to PATH (if not automatic):**
   - Usually installed to: `C:\Program Files\MiKTeX\miktex\bin\x64`
   - Add this to your System PATH environment variable

### Option 2: TeX Live (Complete - Larger Download ~5GB)

1. **Download TeX Live:**
   - Visit: https://tug.org/texlive/windows.html
   - Download install-tl-windows.exe

2. **Install:**
   - Run the installer
   - Choose "Full" installation scheme
   - Wait 30-60 minutes (it's large)

3. **Verify Installation:**
   ```bash
   pdflatex --version
   ```

## macOS Installation

### Using Homebrew (Recommended):
```bash
# Install BasicTeX (smaller, ~100MB)
brew install --cask basictex

# Or install full MacTeX (~4GB)
brew install --cask mactex

# After installation, update your PATH
sudo /usr/local/texlive/2024/bin/universal-darwin/tlmgr update --self
```

## Linux Installation

### Ubuntu/Debian:
```bash
sudo apt-get update
sudo apt-get install texlive-latex-base texlive-latex-extra
```

### Fedora:
```bash
sudo dnf install texlive-scheme-basic texlive-collection-latexextra
```

### Arch Linux:
```bash
sudo pacman -S texlive-core texlive-latexextra
```

## Verify Installation

After installing, verify that `pdflatex` is available:

```bash
pdflatex --version
```

You should see output like:
```
pdfTeX 3.141592653-2.6-1.40.24 (MiKTeX 23.10)
kpathsea version 6.3.5
```

## Testing the Backend

1. **Restart your backend server** after installing LaTeX:
   ```bash
   cd backend
   npm run dev
   ```

2. **Test the compilation endpoint:**
   - Create a resume through the frontend
   - Navigate to the preview page
   - You should see the PDF preview automatically

## Troubleshooting

### "pdflatex not found" Error

**Windows:**
1. Check if pdflatex is in your PATH:
   ```cmd
   where pdflatex
   ```
2. If not found, add MiKTeX bin directory to PATH:
   - Right-click "This PC" → Properties
   - Advanced system settings → Environment Variables
   - Edit "Path" variable
   - Add: `C:\Program Files\MiKTeX\miktex\bin\x64`
   - Restart VS Code and terminals

**macOS/Linux:**
1. Check if pdflatex is in your PATH:
   ```bash
   which pdflatex
   ```
2. If not found, add to your shell profile (~/.bashrc, ~/.zshrc):
   ```bash
   export PATH="/usr/local/texlive/2024/bin/universal-darwin:$PATH"
   ```
3. Reload your shell: `source ~/.bashrc`

### Compilation Errors

If you get LaTeX compilation errors:

1. **Missing Packages:**
   - MiKTeX will auto-install missing packages (if configured)
   - TeX Live: Use `tlmgr install <package-name>`

2. **LaTeX Syntax Errors:**
   - The AI-generated LaTeX might have syntax errors
   - Use the "Code" view in the preview page to inspect the LaTeX
   - Edit the LaTeX code in the edit page and fix syntax errors

3. **Check Backend Logs:**
   - The backend logs will show detailed LaTeX compilation errors
   - Look for lines starting with `!` in the LaTeX log

## Quick Start (Windows)

```cmd
# 1. Install MiKTeX from https://miktex.org/download

# 2. Verify installation
pdflatex --version

# 3. Restart backend server
cd backend
npm run dev

# 4. Test in frontend
cd ..\frontend1
npm run dev

# 5. Create a resume and check preview!
```

## What Happens Behind the Scenes

1. User fills the form → Frontend sends data to backend
2. Backend generates LaTeX code using HuggingFace AI
3. Backend saves LaTeX to database
4. When user views preview:
   - Backend writes LaTeX to temporary `.tex` file
   - Runs `pdflatex` to compile to PDF
   - Returns PDF as binary stream
   - Frontend displays PDF in iframe
5. Temporary files are automatically cleaned up

## Performance Notes

- First compilation may be slower (MiKTeX downloads packages)
- Subsequent compilations are faster (~2-5 seconds)
- PDF preview endpoint generates PDF on-demand
- Edit page uses preview endpoint for live updates

## Alternative: Online LaTeX Compiler (Coming Soon)

If you don't want to install LaTeX locally, we can integrate:
- Overleaf API
- LaTeX.Online
- Cloud LaTeX compilation service

These would compile LaTeX in the cloud without local installation.
