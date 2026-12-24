import { ColorStyle } from "../models/ColorStyle.ts"
import { BackgroundColorStyle } from "../models/BackgroundColorStyle.ts"
import { FontStyle } from "../models/FontStyle.ts"

export interface StyleState {
    color?: ColorStyle
    backgroundColor?: BackgroundColorStyle
    font?: FontStyle
}

export abstract class StyleParser {

    static color?: ColorStyle
    static backgroundColor?: BackgroundColorStyle
    static font?: FontStyle

    static reset(): void {
        this.color = undefined
        this.backgroundColor = undefined
        this.font = undefined
    }

    static snapshot(): StyleState {
        return {
            color: this.color,
            backgroundColor: this.backgroundColor,
            font: this.font,
        }
    }

    static restore(state: StyleState): void {
        this.color = state.color
        this.backgroundColor = state.backgroundColor
        this.font = state.font
    }

    static toAnsiStart(): string {
        let rtnVal = ""

        if (this.color) {
            rtnVal += this.color.ansiStart();
        }

        if (this.backgroundColor) {
            rtnVal += this.backgroundColor.ansiStart();
        }

        if (this.font) {
            rtnVal += this.font.ansiStart();
        }

        return rtnVal;
    }

    static toAnsiEnd(): string {
        let rtnVal = ""

        if (this.color) {
            rtnVal += this.color.ansiEnd();
        }

        if (this.backgroundColor) {
            rtnVal += this.backgroundColor.ansiEnd();
        }

        if (this.font) {
            rtnVal += this.font.ansiEnd();
        }

        return rtnVal;
    }

    static parse(style: string): void {
        if (!style) {
            return;
        }
        const styles = style.split(";")
        styles.forEach(element => {
            this.parseSubStyle(element)
        });
    }

    private static parseSubStyle(subStyle: string) {
        subStyle = subStyle.trim();
        if (subStyle !== "") {
            const colonIdx = subStyle.indexOf(":");
            if (colonIdx === -1) {
                return;
            }
            const name = subStyle.slice(0, colonIdx).trim();
            const value = subStyle.slice(colonIdx + 1).trim();
            if (!name || !value) {
                return;
            }

            switch (name.toLowerCase()) {
                case "color":
                    this.color = new ColorStyle(value);
                    break;
                case "background-color":
                    this.backgroundColor = new BackgroundColorStyle(value)
                    break;
                case "font":
                    this.font = new FontStyle(value)
                    break;
                default:
                    break;
            }
        }
    }
}
