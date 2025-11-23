const vscode = require('vscode');
const { loadDeprecatedMethods } = require('./helpers/fileLoader');
const axios = require('axios');  


function highlightDeprecated(editor, deprecatedMethods) {
    const text = editor.document.getText();
    const decorationType = vscode.window.createTextEditorDecorationType({
        backgroundColor: 'rgba(255,0,0,0.3)'
    });

    const ranges = [];

    for (const method in deprecatedMethods) {
        let match;
        const regex = new RegExp(`\\b${method}\\b`, 'g');
        while ((match = regex.exec(text)) !== null) {
            const startPos = editor.document.positionAt(match.index);   
            const endPos = editor.document.positionAt(match.index + method.length);
            ranges.push({
                range: new vscode.Range(startPos, endPos),
                hoverMessage: deprecatedMethods[method]
            });
        }
    }

    editor.setDecorations(decorationType, ranges);
}

async function checkPlagiarism(code) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
        vscode.window.showErrorMessage("OpenAI API key missing! Add it in .env");
        return;
    }

    const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
            model: 'gpt-4',
            messages: [
                {
                    role: 'user',
                    content: `Check this code for potential plagiarism or copy-paste similarity issues. Provide suspicious parts: \n${code}`
                }
            ]
        },
        {
            headers: { Authorization: `Bearer ${apiKey}` }
        }
    );
    return response.data.choices[0].message.content;
}


function activate(context) {
    let disposable = vscode.commands.registerCommand('extension.checkCode', () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) return;

        const deprecatedMethods = loadDeprecatedMethods();
        console.log("Loaded Deprecated Methods:", deprecatedMethods);

        highlightDeprecated(editor, deprecatedMethods);
    });

    context.subscriptions.push(disposable);
}

function deactivate() {}

module.exports = { activate, deactivate };
