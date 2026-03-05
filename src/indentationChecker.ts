/**
 * IndentationChecker - Detects indentation problems in code
 */
import * as vscode from 'vscode';

export interface IndentationIssue {
    line: number;
    message: string;
    type: 'mixed' | 'inconsistent' | 'linter';
}

export class IndentationChecker {
    private diagnosticCollection: vscode.DiagnosticCollection;

    constructor() {
        this.diagnosticCollection = vscode.languages.createDiagnosticCollection('fahhhIndentation');
    }

    /**
     * Check a document for indentation issues
     */
    public checkDocument(document: vscode.TextDocument): IndentationIssue[] {
        const config = vscode.workspace.getConfiguration('fahhhIndentation');
        const issues: IndentationIssue[] = [];

        if (config.get<boolean>('detectMixedIndentation', true)) {
            issues.push(...this.checkMixedIndentation(document));
        }

        if (config.get<boolean>('detectInconsistentIndentation', true)) {
            issues.push(...this.checkInconsistentIndentation(document));
        }

        // Update diagnostics
        this.updateDiagnostics(document, issues);

        return issues;
    }

    /**
     * Check for mixed tabs and spaces on the same line
     */
    private checkMixedIndentation(document: vscode.TextDocument): IndentationIssue[] {
        const issues: IndentationIssue[] = [];

        for (let i = 0; i < document.lineCount; i++) {
            const line = document.lineAt(i);
            const text = line.text;

            // Skip empty lines
            if (text.trim().length === 0) {
                continue;
            }

            // Get the leading whitespace
            const leadingWhitespace = text.match(/^(\s+)/);
            if (!leadingWhitespace) {
                continue;
            }

            const indent = leadingWhitespace[1];
            const hasTabs = indent.includes('\t');
            const hasSpaces = indent.includes(' ');

            if (hasTabs && hasSpaces) {
                issues.push({
                    line: i,
                    message: `Mixed tabs and spaces on line ${i + 1}`,
                    type: 'mixed'
                });
            }
        }

        return issues;
    }

    /**
     * Check for inconsistent indentation levels
     */
    private checkInconsistentIndentation(document: vscode.TextDocument): IndentationIssue[] {
        const issues: IndentationIssue[] = [];
        const editorConfig = vscode.workspace.getConfiguration('editor', document.uri);
        const tabSize = editorConfig.get<number>('tabSize', 4);
        const insertSpaces = editorConfig.get<boolean>('insertSpaces', true);

        // Only check space-indented files for consistency
        if (!insertSpaces) {
            return issues;
        }

        for (let i = 0; i < document.lineCount; i++) {
            const line = document.lineAt(i);
            const text = line.text;

            // Skip empty lines
            if (text.trim().length === 0) {
                continue;
            }

            // Get leading spaces count
            const leadingSpaces = text.match(/^( +)/);
            if (!leadingSpaces) {
                continue;
            }

            const spaceCount = leadingSpaces[1].length;

            // Check if indentation is a multiple of tabSize
            if (spaceCount % tabSize !== 0) {
                issues.push({
                    line: i,
                    message: `Inconsistent indentation on line ${i + 1}: ${spaceCount} spaces (expected multiple of ${tabSize})`,
                    type: 'inconsistent'
                });
            }
        }

        return issues;
    }

    /**
     * Check if any VS Code diagnostics are indentation-related
     */
    public checkDiagnosticsForIndentation(uri: vscode.Uri): IndentationIssue[] {
        const config = vscode.workspace.getConfiguration('fahhhIndentation');
        if (!config.get<boolean>('detectLinterErrors', true)) {
            return [];
        }

        const issues: IndentationIssue[] = [];
        const diagnostics = vscode.languages.getDiagnostics(uri);

        const indentKeywords = [
            'indent', 'indentation', 'tab', 'whitespace',
            'mixed-spaces', 'no-mixed-spaces', 'tab-width',
            'bad-indentation', 'wrong-indentation', 'expected indentation',
            'unexpected indentation'
        ];

        for (const diag of diagnostics) {
            const msgLower = diag.message.toLowerCase();
            const codeLower = String(diag.code || '').toLowerCase();
            const sourceLower = (diag.source || '').toLowerCase();

            const isIndentRelated = indentKeywords.some(keyword =>
                msgLower.includes(keyword) ||
                codeLower.includes(keyword) ||
                sourceLower.includes(keyword)
            );

            if (isIndentRelated) {
                issues.push({
                    line: diag.range.start.line,
                    message: diag.message,
                    type: 'linter'
                });
            }
        }

        return issues;
    }

    private updateDiagnostics(document: vscode.TextDocument, issues: IndentationIssue[]): void {
        const diagnostics: vscode.Diagnostic[] = issues.map(issue => {
            const line = document.lineAt(issue.line);
            const range = new vscode.Range(issue.line, 0, issue.line, line.firstNonWhitespaceCharacterIndex);
            const diagnostic = new vscode.Diagnostic(
                range,
                `🔊 ${issue.message}`,
                vscode.DiagnosticSeverity.Warning
            );
            diagnostic.source = 'Fahhh!';
            return diagnostic;
        });

        this.diagnosticCollection.set(document.uri, diagnostics);
    }

    public clearDiagnostics(uri: vscode.Uri): void {
        this.diagnosticCollection.delete(uri);
    }

    public dispose(): void {
        this.diagnosticCollection.dispose();
    }
}
