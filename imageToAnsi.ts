import { decode, Pixel, Image } from "https://deno.land/x/jpegts@1.1/mod.ts"

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MiB
const MAX_IMAGE_PIXELS = 16_000_000;

/**
 * draw an image to the terminal.
 * @param imagePath local path or URL
 */
export async function drawImage(imagePath: string) {
    let raw: Uint8Array

    if (isUrl(imagePath)) {
        const res = await fetch(imagePath)
        if (!res.ok) {
            throw new Error(`Failed to fetch image (${res.status} ${res.statusText})`)
        }
        const contentType = res.headers.get("content-type")?.toLowerCase() ?? ""
        if (contentType && !contentType.startsWith("image/")) {
            throw new Error(`Unexpected content-type for image: ${contentType}`)
        }
        raw = await readBodyWithLimit(res, MAX_IMAGE_BYTES)
    } else {
        const stat = await Deno.stat(imagePath)
        if (stat.size > MAX_IMAGE_BYTES) {
            throw new Error(`Image file exceeds maximum allowed size (${MAX_IMAGE_BYTES} bytes)`)
        }
        raw = await Deno.readFile(imagePath)
    }

    const image = decode(raw);
    if (
        image.width <= 0 ||
        image.height <= 0 ||
        image.width * image.height > MAX_IMAGE_PIXELS
    ) {
        throw new Error(`Image dimensions out of bounds: ${image.width}x${image.height}`)
    }
    const rImage = resizeImage(image, image.width, Math.ceil(image.height / 2))
    let appender = "";
    for (let y = 0; y < rImage.height; y++) {
        for (let x = 0; x < rImage.width; x++) {
            const pix = rImage.getPixel(x, y);
            appender += pixelToAnsi(pix)
        }
        appender += "\r\n" + "\x1b[0m"
    }
    console.log(appender)
}

async function readBodyWithLimit(res: Response, maxBytes: number): Promise<Uint8Array> {
    const contentLength = res.headers.get("content-length")
    if (contentLength !== null) {
        const declaredSize = Number(contentLength)
        if (Number.isFinite(declaredSize) && declaredSize > maxBytes) {
            await res.body?.cancel()
            throw new Error(`Image response exceeds maximum allowed size (${maxBytes} bytes)`)
        }
    }

    if (!res.body) {
        return new Uint8Array(0)
    }

    const reader = res.body.getReader()
    const chunks: Uint8Array[] = []
    let total = 0
    while (true) {
        const { done, value } = await reader.read()
        if (done) break
        total += value.byteLength
        if (total > maxBytes) {
            await reader.cancel()
            throw new Error(`Image response exceeds maximum allowed size (${maxBytes} bytes)`)
        }
        chunks.push(value)
    }

    const output = new Uint8Array(total)
    let offset = 0
    for (const chunk of chunks) {
        output.set(chunk, offset)
        offset += chunk.byteLength
    }
    return output
}

function isUrl(path: string): boolean {
    return path.toLowerCase().startsWith("http://") || path.toLowerCase().startsWith("https://")
}

function clampByte(value: number): number {
    if (!Number.isFinite(value)) return 0
    return Math.min(255, Math.max(0, Math.round(value)))
}

function pixelToAnsi(pix: Pixel) {
    const r = clampByte(pix.r)
    const g = clampByte(pix.g)
    const b = clampByte(pix.b)
    const bgStart = `\x1b[48;2;${r};${g};${b}m`
    const cStart = `\x1b[38;2;${r};${g};${b}m`

    return `${bgStart}${cStart}▀`
    // return `${cStart}.${cEnd}`
}


function resizeImage(image: Image, w2: number, h2: number): Image {
    if (w2 <= 0 || h2 <= 0 || w2 * h2 > MAX_IMAGE_PIXELS) {
        throw new Error(`Target image dimensions out of bounds: ${w2}x${h2}`)
    }
    const result = new Image();
    result.width = w2
    result.height = h2
    result.data = new Uint8Array(w2 * h2 * 4);

    const x_ratio = image.width / w2;
    const y_ratio = image.height / h2;
    let px: number, py: number, pix: Pixel
    for (let i = 0; i < h2; i++) {
        for (let j = 0; j < w2; j++) {
            px = Math.floor(j * x_ratio)
            py = Math.floor(i * y_ratio)
            pix = image.getPixel(px, py)
            // set pixel
            result.setPixel(j, i, pix)
        }        
    }
    
    return result
}
