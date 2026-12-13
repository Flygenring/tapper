import {describe, expect, it, vi} from 'vitest'
import {drawArcaneRune, drawGeometricShape, RUNE_VARIANT_COUNT, SHAPE_VARIANT_COUNT} from './particleDrawers'

function createSpyContext(): CanvasRenderingContext2D {
	return {
		save: vi.fn(),
		restore: vi.fn(),
		beginPath: vi.fn(),
		closePath: vi.fn(),
		moveTo: vi.fn(),
		lineTo: vi.fn(),
		bezierCurveTo: vi.fn(),
		arc: vi.fn(),
		fill: vi.fn(),
		stroke: vi.fn(),
		fillStyle: '',
		strokeStyle: '',
		shadowColor: '',
		shadowBlur: 0,
		lineWidth: 1,
		lineCap: 'butt',
		lineJoin: 'miter',
	} as unknown as CanvasRenderingContext2D
}

describe('particleDrawers', () => {
	it('renders every geometric and playing-card suit variant without errors', () => {
		const context = createSpyContext()

		for(let variant = 0; variant < SHAPE_VARIANT_COUNT + 2; variant++) {
			drawGeometricShape(context, variant, 48, '#ffffff')
		}

		expect(context.beginPath).toHaveBeenCalledTimes(SHAPE_VARIANT_COUNT + 2)
		expect(context.fill).toHaveBeenCalledTimes(SHAPE_VARIANT_COUNT + 2)
	})

	it('renders every glowing arcane rune variant and restores canvas shadow state', () => {
		const context = createSpyContext()

		for(let variant = 0; variant < RUNE_VARIANT_COUNT + 2; variant++) {
			drawArcaneRune(context, variant, 40, '#ef4444')
		}

		expect(context.save).toHaveBeenCalledTimes(RUNE_VARIANT_COUNT + 2)
		expect(context.stroke).toHaveBeenCalledTimes(RUNE_VARIANT_COUNT + 2)
		expect(context.restore).toHaveBeenCalledTimes(RUNE_VARIANT_COUNT + 2)
	})
})
