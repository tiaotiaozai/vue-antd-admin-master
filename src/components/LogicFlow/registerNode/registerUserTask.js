export default function registerUserTask(lf) {
	lf.register('userTask', ({ RectNode, RectNodeModel, h }) => {
		class View extends RectNode {
			getShape() {
				const { model } = this.props
				const { x, y, width, height, radius } = model
				const { approverType, approvers } = model.properties
				let subtitle = ''
				if (approverType === 1) {
					if (approvers && approvers.length > 0) {
						subtitle = approvers.map(u => u.name).join(',')
					} else {
						subtitle = '请选择'
					}
				} else if (approverType === 2) {
					subtitle = '指定角色'
				} else if (approverType === 3) {
					subtitle = '直接领导'
				} else if (approverType === 4) {
					subtitle = '发起人自选'
				} else if (approverType === 5) {
					subtitle = '连续多级主管'
				} else {
					subtitle = model.properties.subtitle || ''
				}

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
						fontWeight: 'bold',
						style: 'pointer-events: none;'
					}, model.properties.title || '用户任务'),
					// 下半部分文字
					h('text', {
						fill: '#666666',
						fontSize: 11,
						textAnchor: 'start',
						x: x - width / 2 + 10,
						y: y + height / 4 + 3
					}, '参与人：' + subtitle)
				])
			}
			getText() {
				return null
			}
		}
		class Model extends RectNodeModel {
			setAttributes() {
				this.width = 100
				this.height = 60

				// 设置默认文本（标题），启用编辑
				this.text.editable = true
				this.text.value = this.properties.title || '用户任务'
				// 将文本放置在节点上半部分(头部)居中
				this.text.x = this.x
				this.text.y = this.y - this.height / 4
				this.text.draggable = false

				// 设置自定义锚点
				this.anchorsOffset = [
					[100 / 2, 0],
					[-100 / 2, 0]
				]
			}

			getTextStyle() {
				return {
					fontSize: 12,
					fill: '#ffffff',
					fontWeight: 'bold',
					textAnchor: 'middle'
				}
			}

			updateText(val) {
				super.updateText(val)
				this.setProperties({
					title: val
				})
			}
		}

		return {
			view: View,
			model: Model
		}
	})
}
