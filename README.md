# Fahhh! Indentation Alert 🔊

An essential VS Code extension that plays the legendary **"FAAAAH"** sound whenever it detects an indentation error in your code. Never silently ignore a bad indentation (or mixed tabs and spaces) again!

## 🚀 Features

- **Plays "FAAAAH"** when your code has mixed tabs and spaces
- **Detects inconsistent indentation** within a file (e.g. mostly 4 spaces, but randomly 5 spaces somewhere)
- **Integrates with Linters**: Listens to warnings/errors reported by formatters and linters (like ESLint, Prettier, Python Black/Flake8). If they complain about indentation, you get the FAAAAH!
- **Works on Save or Type**: Get the sound feedback right when you stop typing or save the file.

## ⚙️ Extension Settings

This extension contributes the following settings that can be customized in your VS Code settings.

| Setting | Default | Description |
| ------- | ------- | ----------- |
| `fahhhIndentation.enabled` | `true` | Quickly toggle the sound on or off |
| `fahhhIndentation.volume` | `50` | Volume of the Fahhh sound (0-100) |
| `fahhhIndentation.cooldownSeconds` | `3` | Prevents the sound from spamming continuously |
| `fahhhIndentation.detectMixedIndentation` | `true` | Enable detection of mixed tabs and spaces |
| `fahhhIndentation.detectLinterErrors` | `true` | Reacts to any indentation issues reported by your linters |

## 🛠 Commands

Open the Command Palette (`cmd/ctrl + shift + p`) and run:
- **`Fahhh: Test Sound`** - Play the sound manually to make sure your volume is right
- **`Fahhh: Toggle Sound On/Off`** - Quickly disable if you are in a quiet environment
- **`Fahhh: Check Current File`** - Run the indentation check manually 

---

*Inspired by the FAAAAH on Fail extension by Mastersam07.*
