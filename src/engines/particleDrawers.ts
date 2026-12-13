export const SHAPE_PALETTE = [
	'#ffffff',
	'#fde047',
	'#f472b6',
	'#38bdf8',
	'#4ade80',
	'#fb923c',
] as const

export const RUNE_PALETTE = [
	'#ef4444',
	'#f87171',
	'#fb7185',
	'#c084fc',
	'#f59e0b',
] as const

export const SHAPE_VARIANT_COUNT = 7
export const RUNE_VARIANT_COUNT = 6

export function drawGeometricShape(
	context: CanvasRenderingContext2D,
	shapeIndex: number,
	size: number,
	color: string
): void {
	const radius = size * 0.45
	context.fillStyle = color
	context.beginPath()

	switch (shapeIndex % SHAPE_VARIANT_COUNT) {
		case 0: // Diamond
			context.moveTo(0, -radius)
			context.lineTo(radius * 0.72, 0)
			context.lineTo(0, radius)
			context.lineTo(-radius * 0.72, 0)
			context.closePath()
			break

		case 1: // Five-point star
			for (let point = 0; point < 10; point++) {
				const currentRadius = point % 2 === 0 ? radius : radius * 0.44
				const angle = (point * Math.PI) / 5 - Math.PI / 2
				const x = Math.cos(angle) * currentRadius
				const y = Math.sin(angle) * currentRadius
				if (point === 0) context.moveTo(x, y)
				else context.lineTo(x, y)
			}
			context.closePath()
			break

		case 2: // Heart
			context.moveTo(0, radius * 0.85)
			context.bezierCurveTo(-radius * 1.1, radius * 0.1, -radius * 0.9, -radius * 0.85, 0, -radius * 0.3)
			context.bezierCurveTo(radius * 0.9, -radius * 0.85, radius * 1.1, radius * 0.1, 0, radius * 0.85)
			break

		case 3: // Spade
			context.moveTo(0, -radius * 0.9)
			context.bezierCurveTo(radius * 1.0, -radius * 0.1, radius * 0.85, radius * 0.65, 0, radius * 0.35)
			context.bezierCurveTo(-radius * 0.85, radius * 0.65, -radius * 1.0, -radius * 0.1, 0, -radius * 0.9)
			context.moveTo(-radius * 0.22, radius * 0.85)
			context.lineTo(radius * 0.22, radius * 0.85)
			context.lineTo(0, radius * 0.25)
			context.closePath()
			break

		case 4: // Club
			context.arc(0, -radius * 0.36, radius * 0.34, 0, Math.PI * 2)
			context.arc(-radius * 0.34, radius * 0.14, radius * 0.34, 0, Math.PI * 2)
			context.arc(radius * 0.34, radius * 0.14, radius * 0.34, 0, Math.PI * 2)
			context.moveTo(-radius * 0.2, radius * 0.85)
			context.lineTo(radius * 0.2, radius * 0.85)
			context.lineTo(0, radius * 0.15)
			context.closePath()
			break

		case 5: // Triangle
			for (let vertex = 0; vertex < 3; vertex++) {
				const angle = (vertex * Math.PI * 2) / 3 - Math.PI / 2
				const x = Math.cos(angle) * radius
				const y = Math.sin(angle) * radius
				if (vertex === 0) context.moveTo(x, y)
				else context.lineTo(x, y)
			}
			context.closePath()
			break

		default: // Hexagon
			for (let vertex = 0; vertex < 6; vertex++) {
				const angle = (vertex * Math.PI) / 3
				const x = Math.cos(angle) * radius * 0.85
				const y = Math.sin(angle) * radius * 0.85
				if (vertex === 0) context.moveTo(x, y)
				else context.lineTo(x, y)
			}
			context.closePath()
			break
	}

	context.fill()
}

export function drawArcaneRune(
	context: CanvasRenderingContext2D,
	shapeIndex: number,
	size: number,
	color: string
): void {
	const half = size * 0.42
	context.save()
	context.strokeStyle = color
	context.shadowColor = color
	context.shadowBlur = size * 0.35
	context.lineWidth = Math.max(2, size * 0.08)
	context.lineCap = 'round'
	context.lineJoin = 'round'

	context.beginPath()
	switch (shapeIndex % RUNE_VARIANT_COUNT) {
		case 0: // Algiz (Protection / Magic Resistance ward)
			context.moveTo(0, half)
			context.lineTo(0, -half)
			context.moveTo(0, -half * 0.15)
			context.lineTo(-half * 0.65, -half * 0.85)
			context.moveTo(0, -half * 0.15)
			context.lineTo(half * 0.65, -half * 0.85)
			break

		case 1: // Othala (Diamond ward)
			context.moveTo(-half * 0.55, half)
			context.lineTo(half * 0.55, -half * 0.15)
			context.lineTo(0, -half)
			context.lineTo(-half * 0.55, -half * 0.15)
			context.lineTo(half * 0.55, half)
			break

		case 2: // Dagaz (Hourglass barrier)
			context.moveTo(-half * 0.6, -half * 0.8)
			context.lineTo(-half * 0.6, half * 0.8)
			context.lineTo(half * 0.6, -half * 0.8)
			context.lineTo(half * 0.6, half * 0.8)
			context.closePath()
			break

		case 3: // Fehu (Arcane energy branches)
			context.moveTo(-half * 0.35, half)
			context.lineTo(-half * 0.35, -half)
			context.moveTo(-half * 0.35, -half * 0.25)
			context.lineTo(half * 0.55, -half * 0.9)
			context.moveTo(-half * 0.35, half * 0.25)
			context.lineTo(half * 0.55, -half * 0.35)
			break

		case 4: // Sowilo (Lightning strike)
			context.moveTo(half * 0.45, -half)
			context.lineTo(-half * 0.45, -half * 0.1)
			context.lineTo(half * 0.45, half * 0.1)
			context.lineTo(-half * 0.45, half)
			break

		default: // Bind-rune shield circle
			context.arc(0, 0, half * 0.78, 0, Math.PI * 2)
			context.moveTo(0, -half * 0.78)
			context.lineTo(0, half * 0.78)
			context.moveTo(-half * 0.55, 0)
			context.lineTo(half * 0.55, 0)
			break
	}

	context.stroke()
	context.restore()
}
