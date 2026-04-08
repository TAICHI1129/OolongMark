(function(global) {

function parse(input) {
    const lines = input.split("\n");

    let i = 0;
    let variables = {};
    let output = "";
    let stack = [];

    const trim = s => s.trim();

    // ======================
    // 変数展開
    // ======================
    function replaceVars(text) {
        return text.replace(/\$([a-zA-Z_]\w*)(\[(\d+)\])?/g, (_, name, __, index) => {
            let val = variables[name];
            if (val === undefined) return "";

            if (index !== undefined) return val[index] ?? "";
            return val;
        });
    }

    // ======================
    // インライン（BBCode風）
    // ======================
    function parseInline(text) {
        return text
            .replace(/\[b\](.*?)\[\/b\]/g, "<b>$1</b>")
            .replace(/\[i\](.*?)\[\/i\]/g, "<i>$1</i>")
            .replace(/\[red\](.*?)\[\/red\]/g, '<span style="color:red">$1</span>')
            .replace(/\[#([0-9a-fA-F]{6})\](.*?)\[\/#\1\]/g,
                '<span style="color:#$1">$2</span>');
    }

    function extractText(line) {
        const m = line.match(/"(.*)"/);
        if (!m) return "";
        let text = m[1];
        text = replaceVars(text);
        text = parseInline(text);
        return text;
    }

    function openTag(tag, attrStr="") {
        stack.push(tag);
        return `<${tag}${attrStr ? " " + attrStr : ""}>`;
    }

    function closeTag() {
        const tag = stack.pop() || "div";
        return `</${tag}>`;
    }

    function parseAttributes(str) {
        const regex = /(\w+)\s*=\s*"([^"]*)"/g;
        let m, attrs = [];
        while ((m = regex.exec(str))) {
            attrs.push(`${m[1]}="${m[2]}"`);
        }
        return attrs.join(" ");
    }

    // ======================
    // メイン処理
    // ======================
    while (i < lines.length) {
        let line = trim(lines[i]);

        // 空行
        if (!line) { i++; continue; }

        // コメント
        if (line.startsWith("#")) { i++; continue; }

        // 複数行コメント
        if (line.startsWith("<-")) {
            while (i < lines.length && !lines[i].includes("->")) i++;
            i++; continue;
        }

        // HTMLブロック
        if (line.startsWith("-html>")) {
            i++;
            while (i < lines.length && !lines[i].startsWith(">html-")) {
                output += lines[i] + "\n";
                i++;
            }
            i++;
            continue;
        }

        // 変数定義
        if (line.startsWith("<-variable")) {
            i++;
            while (i < lines.length && !lines[i].startsWith("variable->")) {
                let l = trim(lines[i]);
                const m = l.match(/^(\w+)\s*=\s*(.+)$/);

                if (m) {
                    let key = m[1];
                    let val = m[2];

                    if (val.startsWith('"')) {
                        val = val.slice(1, -1);
                    }
                    else if (val.startsWith("[")) {
                        val = val
                            .slice(1, -1)
                            .split(",")
                            .map(v => v.trim().replace(/^"|"$/g, ""));
                    }
                    else if (!isNaN(val)) {
                        val = Number(val);
                    }

                    variables[key] = val;
                }
                i++;
            }
            i++;
            continue;
        }

        // 見出し
        if (line.startsWith("!!! ")) {
            output += `<h3>${extractText(line)}</h3>`;
        }
        else if (line.startsWith("!! ")) {
            output += `<h2>${extractText(line)}</h2>`;
        }
        else if (line.startsWith("! ")) {
            output += `<h1>${extractText(line)}</h1>`;
        }

        // テキスト
        else if (line.startsWith("txt ")) {
            output += `<p>${extractText(line)}</p>`;
        }

        // 改行
        else if (line === "br") {
            output += "<br>";
        }

        // リスト
        else if (line.startsWith("li ")) {
            output += `<li>${extractText(line)}</li>`;
        }

        // コンテナ開始
        else if (line.endsWith("{")) {
            const match = line.match(/^(\w+)(\((.*?)\))?\s*{$/);
            if (match) {
                const tag = match[1];
                const attr = match[3] ? parseAttributes(match[3]) : "";
                output += openTag(tag, attr);
            }
        }

        // 閉じ
        else if (line === "}") {
            output += closeTag();
        }

        i++;
    }

    return output;
}

// ======================
// API
// ======================

const Oolong = {

    parse,

    render(target, input) {
        const el = document.querySelector(target);
        if (!el) return;
        el.innerHTML = parse(input);
    },

    mount(element, input) {
        element.innerHTML = parse(input);
    },

    auto() {
        document.querySelectorAll("[oolong]").forEach(el => {
            el.innerHTML = parse(el.innerText);
        });
    }

};

// グローバル公開
global.Oolong = Oolong;

})(window);
