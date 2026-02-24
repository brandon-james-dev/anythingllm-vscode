import * as vscode from "vscode";
import { AnythingLLMClient } from "./anythingllm-client/api";
import { SidebarProvider } from "./sidebarView";
import { debounce } from "./utils";

let statusItem: vscode.StatusBarItem;
let client: AnythingLLMClient;

export function activate(context: vscode.ExtensionContext) {
    client = new AnythingLLMClient();

    statusItem = vscode.window.createStatusBarItem(
        vscode.StatusBarAlignment.Right,
        100
    );
    statusItem.text = "";
    statusItem.show();
    context.subscriptions.push(statusItem);

    const sidebarProvider = new SidebarProvider(context.extensionUri);

    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(
            "anythingllm-settings-view",
            sidebarProvider
        )
    );

    context.subscriptions.push(
        vscode.commands.registerCommand("anythingllm.refreshStatus", () => {
            updateModelStatus();
        })
    );

    updateModelStatus();

    context.subscriptions.push(
        vscode.languages.registerCompletionItemProvider(
            { scheme: "file", language: "*" },
            {
                async provideCompletionItems(document, position) {
                    if (!(await client.isOnline())) {
                        statusItem.text = "$(warning) AnythingLLM offline";
                        return [];
                    }

                    const prefix = document.getText(
                        new vscode.Range(
                            position.with(undefined, 0),
                            position
                        )
                    );

                    const text = await client.complete(prefix);
                    if (!text) return [];

                    return [
                        new vscode.CompletionItem(
                            text,
                            vscode.CompletionItemKind.Text
                        )
                    ];
                }
            },
            "."
        )
    );

    // Inline completion with debounce + streaming + cancellation + status
    const debouncedStream = debounce(
        async (text: string, position: vscode.Position) => {
            client.cancelOngoing();

            const controller = new AbortController();
            client.setController(controller);

            statusItem.text = `$(sync~spin) ${modelName()}: Generating…`;

            const stream = client.streamComplete(text, controller.signal);

            let accumulated = "";
            const items: vscode.InlineCompletionItem[] = [];

            try {
                for await (const token of stream) {
                    if (controller.signal.aborted) {
                        statusItem.text = `$(circle-slash) ${modelName()}: Cancelled`;
                        setTimeout(() => updateModelStatus(), 800);
                        return [];
                    }

                    accumulated += token;

                    items.push({
                        insertText: accumulated,
                        range: new vscode.Range(position, position)
                    });
                }

                updateModelStatus();
                return items;
            } catch {
                updateModelStatus();
                return [];
            }
        },
        250
    );

    context.subscriptions.push(
        vscode.languages.registerInlineCompletionItemProvider(
            { pattern: "**" },
            {
                async provideInlineCompletionItems(document, position) {
                    if (!(await client.isOnline())) {
                        statusItem.text = "$(warning) AnythingLLM offline";
                        return;
                    }

                    const fullText = document.getText();

                    client.cancelOngoing();

                    const items = await debouncedStream(fullText, position);
                    if (!items || !items.length) return;

                    return { items };
                }
            }
        )
    );

    // Generate command
    context.subscriptions.push(
        vscode.commands.registerCommand("anythingllm.generate", async () => {
            if (!(await client.isOnline())) {
                statusItem.text = "$(warning) AnythingLLM offline";
                vscode.window.showWarningMessage(
                    "AnythingLLM is not running."
                );
                return;
            }

            const prompt = await vscode.window.showInputBox({
                prompt: "What would you like to generate?"
            });
            if (!prompt) return;

            await runGeneration(prompt, false);
        })
    );

    // Edit command
    context.subscriptions.push(
        vscode.commands.registerCommand("anythingllm.edit", async () => {
            if (!(await client.isOnline())) {
                statusItem.text = "$(warning) AnythingLLM offline";
                vscode.window.showWarningMessage(
                    "AnythingLLM is not running."
                );
                return;
            }

            const editor = vscode.window.activeTextEditor;
            if (!editor) return;

            const selection = editor.document.getText(editor.selection);
            if (!selection) {
                vscode.window.showWarningMessage("Select text to edit.");
                return;
            }

            const instruction = await vscode.window.showInputBox({
                prompt: "How should I edit the selected text?"
            });
            if (!instruction) return;

            await runGeneration(instruction, true, selection);
        })
    );
}

export function deactivate() {
    client?.cancelOngoing();
}

function updateModelStatus() {
    const cfg = vscode.workspace.getConfiguration("anythingllm");
    const model = cfg.get<string>("model") || "No model selected";
    statusItem.text = `$(chip) Model: ${model}`;
}

function modelName() {
    const cfg = vscode.workspace.getConfiguration("anythingllm");
    return cfg.get<string>("model") || "Model";
}

async function runGeneration(
    instruction: string,
    isEdit: boolean,
    selectedText?: string
) {
    client.cancelOngoing();

    const controller = new AbortController();
    client.setController(controller);

    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const model = modelName();
    statusItem.text = `$(sync~spin) ${model}: Generating…`;

    const basePrompt = isEdit
        ? `Edit the following text according to the instruction.\n\nInstruction: ${instruction}\n\nText:\n${selectedText}`
        : instruction;

    const stream = client.streamComplete(basePrompt, controller.signal);

    let accumulated = "";

    try {
        for await (const token of stream) {
            if (controller.signal.aborted) {
                statusItem.text = `$(circle-slash) ${model}: Cancelled`;
                setTimeout(() => updateModelStatus(), 800);
                return;
            }

            accumulated += token;

            await editor.edit((editBuilder) => {
                if (isEdit) {
                    editBuilder.replace(editor.selection, accumulated);
                } else {
                    editBuilder.insert(editor.selection.active, accumulated);
                }
            });
        }

        updateModelStatus();
    } catch {
        updateModelStatus();
    }
}