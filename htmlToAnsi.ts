import { parse, HTMLElement, Node, TextNode } from "./tsdom/tsdom.ts"
import { StyleParser } from "./tsdom/styleparser.ts"

export function toAnsi(html: string): string {
    const data = `<div>${html}</div>`.trim()
    const root = parse(data)
    if (root instanceof HTMLElement && root.firstChild) {
        StyleParser.reset()
        try {
            return getInked(root.firstChild)
        } finally {
            StyleParser.reset()
        }
    }
    return html; // in case of error
}

function getInked(n: Node, parentAnsiStart: string = ""): string {
    let rtnVal = ""
    n.childNodes.forEach(el => {
        if (el instanceof TextNode) {
            rtnVal += el.text
        }
        if (el instanceof HTMLElement) {
            const prevState = StyleParser.snapshot()
            try {
                const style = el.attributes.style
                if (style) {
                    StyleParser.parse(style);
                }
                const ansiStart = StyleParser.toAnsiStart()
                const ansiEnd = `${StyleParser.toAnsiEnd()}${parentAnsiStart}`

                rtnVal += `${ansiStart}${getInked(el, ansiStart)}${ansiEnd}`
            } finally {
                StyleParser.restore(prevState)
            }
        }
    })
    return rtnVal
}
