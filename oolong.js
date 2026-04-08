(function(global) {

function parse(input) {
    const lines = input.split("\n");

    let i = 0;
    let variables = {};
    let output = "";
    let stack = [];

    const trim = s => s.trim();

    function replaceVars(text) {
        return text.replace(/\$([a-zA-Z_]\w*)(\[(\d+)\])?/g, (_, name, __, index) => {
            let val = variables[name];
            if (val === undefined) return "";

            if (index !== undefined) return val[index] ?? "";
            return val;
        });
    }

    function extractText(line) {
        const m = line.match(/"(.*)"/);
        return m ? replaceVars(m[1]) : "";
    }

    function openTag(tag) {
        stack.push(tag);
        return `<${tag}>`;
    }

    function closeTag() {
        const tag = stack.pop() || "div";
        return `</${tag}>`;
    }

    while (i < lines.length) {
        let line = trim(lines[i]);

        if (!line) { i++; continue; }

        if (line.startsWith("#")) { i++; continue; }

        if (line.startsWith("<-")) {
            while (i < lines.length && !lines[i].includes("->")) i++;
            i++; continue;
        }

        if (line.startsWith("-html>")) {
            i++;
            while (i < lines.length && !lines[i].startsWith(">html-")) {
                output += lines[i] + "\n";
                i++;
            }
            i++;
            continue;
        }

        if (line.startsWith("<-variable")) {
            i++;
            while (i < lines.length && !lines[i].startsWith("variable->")) {
                const m = lines[i].trim().match(/^(\w+)\s*=\s*(.+)$/);
                if (m) {
                    let key = m[1];
                    let val = m[2];

                    if (val.startsWith('"')) val = val.slice(1, -1);
                    else if (val.startsWith("[")) {
                        val = val.slice(1, -1).split(",").map(v => v.trim().replace(/^"|"$/g, ""));
                    } else if (!isNaN(val)) val = Number(val);

                    variables[key] = val;
                }
                i++;
            }
            i++;
            continue;
        }

        if (line.startsWith("! ")) output += `<h1>${extractText(line)}</h1>`;
        else if (line.startsWith("!! ")) output += `<h2>${extractText(line)}</h2>`;
        else if (line.startsWith("!!! ")) output += `<h3>${extractText(line)}</h3>`;
        else if (line.startsWith("txt ")) {
            let t = extractText(line)
                .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")
                .replace(/\*(.*?)\*/g, "<i>$1</i>")
                .replace(/`(.*?)`/g, "<code>$1</code>");
            output += `<p>${t}</p>`;
        }
        else if (line === "br") output += "<br>";

        else if (line.endsWith("{")) {
            const tag = line.match(/^(\w+)/)[1];
            output += openTag(tag);
        }

        else if (line === "}") {
            output += closeTag();
        }

        else if (line.startsWith("li ")) {
            output += `<li>${extractText(line)}</li>`;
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
    }

};

// グローバル公開
global.Oolong = Oolong;

})(window);
