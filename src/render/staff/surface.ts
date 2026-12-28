import { Renderer, type SVGContext } from "vexflow/bravura";

/**
 * Empty `element` and put an SVG in it to draw on, with a `width` by `height`
 * view box, so CSS sizes the SVG and the drawing scales with it.
 */
export function createSurface(
	element: HTMLDivElement,
	width: number,
	height: number,
): SVGContext {
	element.replaceChildren();
	const renderer = new Renderer(element, Renderer.Backends.SVG);
	renderer.resize(width, height);
	const ctx = renderer.getContext() as SVGContext;
	// VexFlow also sets the size as inline styles without a unit. Chromium takes
	// them as pixels on an SVG element, which would override the CSS size.
	ctx.svg.style.removeProperty("width");
	ctx.svg.style.removeProperty("height");
	ctx.setViewBox(0, 0, width, height);
	return ctx;
}
