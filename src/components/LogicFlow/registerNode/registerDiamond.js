export default function registerUser(lf) {
	lf.register('diamond', ({ RectNode, RectNodeModel, h }) => {
		class View extends RectNode {
			getShape() {
				const { model } = this.props
				const { x, y, width, height } = model

				// 计算菱形的路径点
				const halfWidth = width / 2
				const halfHeight = height / 2
				const diamondPath = `M ${x} ${y - halfHeight} L ${x + halfWidth} ${y} L ${x} ${y + halfHeight} L ${x - halfWidth} ${y} Z`

				return h('g', {}, [
					// 菱形背景
					h('path', {
						d: diamondPath,
						fill: 'white',
						stroke: '#1b7fff',
						strokeWidth: 2
					}),
					// 蓝色X标记 - 第一条线（左上到右下）
					h('line', {
						x1: x - halfWidth * 0.3,
						y1: y - halfHeight * 0.3,
						x2: x + halfWidth * 0.3,
						y2: y + halfHeight * 0.3,
						stroke: '#1b7fff',
						strokeWidth: 2,
						strokeLinecap: 'round'
					}),
					// 蓝色X标记 - 第二条线（右上到左下）
					h('line', {
						x1: x + halfWidth * 0.3,
						y1: y - halfHeight * 0.3,
						x2: x - halfWidth * 0.3,
						y2: y + halfHeight * 0.3,
						stroke: '#1b7fff',
						strokeWidth: 2,
						strokeLinecap: 'round'
					})
				])
			}
		}
		class Model extends RectNodeModel {
			setAttributes() {
				this.width = 60
				this.height = 60
				// 设置默认文本
				this.text.value = ''
				// 设置菱形的锚点（上下左右四个点）
				this.anchorsOffset = [
					[0, -30], // 上
					[30, 0],  // 右
					[0, 30],  // 下
					[-30, 0]  // 左
				]
			}
		}
		return {
			view: View,
			model: Model
		}
	})
}
