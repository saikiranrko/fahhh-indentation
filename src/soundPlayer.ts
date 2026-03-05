/**
 * SoundPlayer - Cross-platform audio playback for VS Code extensions
 */
import * as path from 'path';
import { exec } from 'child_process';
import * as vscode from 'vscode';

export class SoundPlayer {
    private soundFilePath: string;
    private lastPlayTime: number = 0;
    private isPlaying: boolean = false;

    constructor(extensionPath: string) {
        this.soundFilePath = path.join(extensionPath, 'media', 'fahhh.wav');
    }

    public play(): void {
        const config = vscode.workspace.getConfiguration('fahhhIndentation');
        const enabled = config.get<boolean>('enabled', true);
        const cooldown = config.get<number>('cooldownSeconds', 3) * 1000;
        const volume = config.get<number>('volume', 50);

        if (!enabled || this.isPlaying) {
            return;
        }

        // Cooldown check
        const now = Date.now();
        if (now - this.lastPlayTime < cooldown) {
            return;
        }

        this.lastPlayTime = now;
        this.isPlaying = true;

        const platform = process.platform;
        let cmd: string;

        if (platform === 'darwin') {
            // macOS - use afplay with volume (0-255 scale)
            const vol = Math.round((volume / 100) * 255);
            cmd = `afplay -v ${vol / 255} "${this.soundFilePath}"`;
        } else if (platform === 'win32') {
            // Windows - use PowerShell
            cmd = `powershell -c "(New-Object Media.SoundPlayer '${this.soundFilePath}').PlaySync()"`;
        } else {
            // Linux - try aplay, then paplay
            cmd = `aplay "${this.soundFilePath}" 2>/dev/null || paplay "${this.soundFilePath}" 2>/dev/null`;
        }

        exec(cmd, (error) => {
            this.isPlaying = false;
            if (error) {
                console.log('Fahhh sound playback error:', error.message);
            }
        });
    }
}
