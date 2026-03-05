/**
 * Fahhh! Indentation Alert Extension
 */
import * as vscode from 'vscode';
import { IndentationChecker } from './indentationChecker';
import { SoundPlayer } from './soundPlayer';

export function activate(context: vscode.ExtensionContext) {
    console.log('Fahhh! Indentation Alert is now active!');

    const checker = new IndentationChecker();
    const soundPlayer = new SoundPlayer(context.extensionPath);

    // --- Commands ---

    // Toggle Sound
    context.subscriptions.push(
        vscode.commands.registerCommand('fahhhIndentation.toggle', () => {
            const config = vscode.workspace.getConfiguration('fahhhIndentation');
            const currentState = config.get<boolean>('enabled', true);
            config.update('enabled', !currentState, vscode.ConfigurationTarget.Global);
            vscode.window.showInformationMessage(`Fahhh sound is now ${!currentState ? 'ENABLED' : 'DISABLED'}`);
        })
    );

    // Test Sound
    context.subscriptions.push(
        vscode.commands.registerCommand('fahhhIndentation.testSound', () => {
            soundPlayer.play();
            vscode.window.showInformationMessage('Playing "Fahhh!"');
        })
    );

    // Check Now
    context.subscriptions.push(
        vscode.commands.registerCommand('fahhhIndentation.checkNow', () => {
            const editor = vscode.window.activeTextEditor;
            if (editor) {
                const issues = checker.checkDocument(editor.document);
                if (issues.length > 0) {
                    soundPlayer.play();
                    vscode.window.showWarningMessage(`Found ${issues.length} indentation issue(s)! FAHHH!`);
                } else {
                    vscode.window.showInformationMessage('Indentation looks good. No Fahhh required.');
                }
            } else {
                vscode.window.showErrorMessage('No active active document to check.');
            }
        })
    );

    // --- Event Listeners ---

    // Check on Save
    context.subscriptions.push(
        vscode.workspace.onDidSaveTextDocument((document) => {
            const config = vscode.workspace.getConfiguration('fahhhIndentation');
            if (config.get<boolean>('triggerOnSave', true)) {
                checkAndPlay(document, checker, soundPlayer);
            }
        })
    );

    // Check on Type (throttled)
    let typingTimeout: NodeJS.Timeout | undefined;
    context.subscriptions.push(
        vscode.workspace.onDidChangeTextDocument((event) => {
            const config = vscode.workspace.getConfiguration('fahhhIndentation');
            if (config.get<boolean>('triggerOnType', true)) {
                if (typingTimeout) {
                    clearTimeout(typingTimeout);
                }
                // Check 1.5 seconds after typing stops
                typingTimeout = setTimeout(() => {
                    checkAndPlay(event.document, checker, soundPlayer);
                }, 1500);
            }
        })
    );

    // Monitor Diagnostics (Linter errors like ESLint, Prettier, Python Black/Flake8, etc.)
    context.subscriptions.push(
        vscode.languages.onDidChangeDiagnostics((event) => {
            const config = vscode.workspace.getConfiguration('fahhhIndentation');
            if (!config.get<boolean>('detectLinterErrors', true)) {
                return;
            }

            for (const uri of event.uris) {
                // Ignore output channels and other non-files
                if (uri.scheme !== 'file') {
                    continue;
                }

                const issues = checker.checkDiagnosticsForIndentation(uri);
                if (issues.length > 0) {
                    soundPlayer.play();
                }
            }
        })
    );

    // Cleanup when file closes
    context.subscriptions.push(
        vscode.workspace.onDidCloseTextDocument((document) => {
            checker.clearDiagnostics(document.uri);
        })
    );

    context.subscriptions.push(checker);
}

function checkAndPlay(document: vscode.TextDocument, checker: IndentationChecker, soundPlayer: SoundPlayer): void {
    // Only check files, not output panels
    if (document.uri.scheme !== 'file') {
        return;
    }

    const issues = checker.checkDocument(document);
    if (issues.length > 0) {
        soundPlayer.play();
    }
}

export function deactivate() { }
