export default function registerUser(lf) {
	lf.register('rect', ({ RectNode, RectNodeModel, h }) => {
		class View extends RectNode {
			getShape() {
				const { model } = this.props
				const { x, y, width, height, radius } = model
				console.log(2222, model)

				return h('g', {}, [
					// 整体边框
					h('rect', {
						x: x - width / 2,
						y: y - height / 2,
						rx: radius,
						ry: radius,
						width,
						height,
						fill: 'white',
						stroke: '#d9d9d9',
						strokeWidth: 1
					}),
					// 上半部分蓝色背景
					h('rect', {
						x: x - width / 2,
						y: y - height / 2,
						rx: radius,
						ry: 0,
						width,
						height: height / 2,
						fill: '#1890ff',
						stroke: 'none'
					}),
					// 上半部分标题文字
					h('text', {
						fill: '#ffffff',
						fontSize: 12,
						textAnchor: 'start',
						x: x - width / 2 + 10,
						y: y - height / 4 + 4,
						fontWeight: 'bold'
					}, model.properties.title || '用户任务'),
					// 下半部分文字
					h('text', {
						fill: '#666666',
						fontSize: 11,
						textAnchor: 'start',
						x: x - width / 2 + 10,
						y: y + height / 4 + 3
					}, '参与人：'+model.properties.subtitle)
				])
			}
		}
		class Model extends RectNodeModel {
			setAttributes() {
				this.width = 100
				this.height = 60
				// 设置默认文本
				this.text.value = ''
				// 设置自定义锚点
				this.anchorsOffset = [
					[100 / 2, 0],
					[-100 / 2, 0]
				]

				/* const circleOnlyAsTarget = {
					message: '',
					validate: (source, target) => {
						const targetData = lf.getNodeData(target.id)
						const edgeData = lf.getGraphData().edges || []
						let curSourceId = null
						const targetIds = []
						for (let i = 0; i < edgeData.length; i++) {
							if (edgeData[i].targetNodeId === source.id) {
								curSourceId = edgeData[i].sourceNodeId
								break
							}
						}

						edgeData.forEach((item) => {
							if (curSourceId && item.sourceNodeId === curSourceId) {
								targetIds.push(item.targetNodeId)
							}
						})

						if (targetData.text.value === '开始') {
							circleOnlyAsTarget.message = '开始节点不能作为连线的终点'
							return false
						} else if (curSourceId && curSourceId === target.id) {
							circleOnlyAsTarget.message = '无法连接'
							return false
						} else if (targetIds.includes(target.id)) {
							circleOnlyAsTarget.message = '相邻节点无法连接'
							return false
						} else {
							return true
						}
					}
				}

				this.sourceRules.push(circleOnlyAsTarget) */
			}
		}
		return {
			view: View,
			model: Model
		}
	})
}
