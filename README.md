# OolongMark

A lightweight markup language designed to be simple like Markdown, structured like HTML, and usable directly in the browser.


---

✨ Features

Simple and readable syntax

HTML-compatible (escape to raw HTML anytime)

Built-in variable system

BBCode-style inline formatting

Works directly in the browser (no build tools required)



---

📦 Installation

Option 1: Direct script

<script src="oolong.js"></script>


---

Option 2: CDN (recommended)

<script src="https://cdn.jsdelivr.net/gh/YOUR_USERNAME/oolongmark/oolong.js"></script>


---

🚀 Quick Start

<div id="app"></div>

<script>
Oolong.render("#app", `
@OolongMark

! "Hello Oolong"

txt "This is [b]bold[/b] and [#00ff00]green[/#00ff00] text."

: end
`);
</script>


---

🧩 Syntax

Headers

! "H1"
!! "H2"
!!! "H3"


---

Text

txt "Paragraph text"


---

Line Break

br


---

Containers

div {
    txt "Inside div"
}


---

Lists

ul {
    li "Item 1"
    li "Item 2"
}


---

Variables

<-variable
title = "Hello"
items = ["A", "B"]
variable->

Usage:

! "$title"
li "$items[0]"


---

Inline Formatting

[b]bold[/b]
[i]italic[/i]
[red]red text[/red]
[#ff0000]custom color[/#ff0000]


---

Raw HTML

-html>
<div class="box">Hello</div>
>html-


---

Comments

# single line

<-
multi line
->


---

🧠 API

Oolong.parse(input)

Returns HTML string.

const html = Oolong.parse(input);


---

Oolong.render(selector, input)

Render directly into DOM.

Oolong.render("#app", input);


---

Oolong.mount(element, input)

Render into a DOM element.

Oolong.mount(document.getElementById("app"), input);


---

Oolong.auto()

Auto-render elements with oolong attribute.

<div oolong>
! "Auto render"
</div>

Oolong.auto();


---

⚠️ Notes

Variables are read-only and defined only in <-variable block

Unknown commands are ignored

Raw HTML is not sanitized (use carefully)



---

📄 License

MIT


---

🫖 About

OolongMark is designed to balance simplicity and flexibility.

Use it when Markdown is too limited, and HTML is too verbose.
