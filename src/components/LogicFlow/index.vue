<template>
	<div>
		<!-- 保存功能工具栏 -->
		<div class="flow-toolbar">
			<a-button type="primary" @click="saveAsJson" :loading="saving">
				<template #icon><SaveOutlined /></template>
				保存为JSON
			</a-button>
			<a-button @click="saveToLocalStorage" :loading="saving">
				<template #icon><DatabaseOutlined /></template>
				保存到本地
			</a-button>
			<a-button @click="exportAsImage" :loading="exporting">
				<template #icon><PictureOutlined /></template>
				导出图片
			</a-button>
			<a-button @click="loadFromLocalStorage">
				<template #icon><FolderOpenOutlined /></template>
				加载本地数据
			</a-button>
			<a-upload
				:show-upload-list="false"
				:before-upload="loadFromFile"
				accept=".json"
			>
				<a-button>
					<template #icon><UploadOutlined /></template>
					加载JSON文件
				</a-button>
			</a-upload>
			<a-button @click="clearData">
				<template #icon><DeleteOutlined /></template>
				清空
			</a-button>
			<a-button @click="viewData">
				<template #icon><EyeOutlined /></template>
				查看数据
			</a-button>
		</div>
		<div id="flow"></div>
		<a-modal
			v-model:visible="dataVisible"
			title="流程图数据"
			width="800px"
			:footer="null"
		>
			<pre style="max-height: 600px; overflow: auto; background-color: #f5f5f5; padding: 15px; border-radius: 4px;">{{ currentData }}</pre>
		</a-modal>
	</div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue'
import LogicFlow from '@logicflow/core'
import { Control, Menu, DndPanel, SelectionSelect } from '@logicflow/extension'
import '@logicflow/core/dist/style/index.css'
import '@logicflow/extension/lib/style/index.css'
import { registerCircle, registerRect, registerDiamond, registerUserTask } from './registerNode'
import { message } from 'ant-design-vue'
import {
	SaveOutlined,
	DatabaseOutlined,
	PictureOutlined,
	FolderOpenOutlined,
	UploadOutlined,
	DeleteOutlined,
	EyeOutlined
} from '@ant-design/icons-vue'

LogicFlow.use(Control) // 控制面板
LogicFlow.use(Menu) // 右键菜单
LogicFlow.use(DndPanel) // 拖拽面板
LogicFlow.use(SelectionSelect) // 框选

export default {
	name: 'LogicFlow',
	components: {
		SaveOutlined,
		DatabaseOutlined,
		PictureOutlined,
		FolderOpenOutlined,
		UploadOutlined,
		DeleteOutlined,
		EyeOutlined
	},
	props: {
		nodeData: {
			type: Object,
			default: () => {}
		}
	},
	emits: ['node-click', 'blank-click','edge-click'],
	setup(props, { emit }) {
		// data
		const lf = ref(null)
		const saving = ref(false)
		const exporting = ref(false)
		const dataVisible = ref(false)
		const currentData = ref('')
		const config = reactive({
			stopScrollGraph: true,
			stopZoomGraph: true,
			snapline: true,
			keyboard: {
				enabled: true
			},
			height: '100%',
			grid: {
				type: 'dot',
				size: 10
			},
			textEdit: true,
			style: {
				rect: {
					// 矩形样式
					width: 120,
					height: 60,
					radius: 6,
					stroke: '#187DFF',
					fill: '#f8f9fa'
				},
				diamond: {
					// 菱形样式
					width: 60,
					height: 60,
					stroke: '#187DFF',
					fill: '#f8f9fa'
				},
				circle: {
					// 圆形样式
					r: 20,
					stroke: '#187DFF'
				},
				line: {
					// 直线
					stroke: '#187DFF'
				},
				polyline: {
					// 折线
					stroke: '#187DFF'
				},
				edgeText: {
					// 边文字样式
					fontSize: 14,
					fill: '#333333',
					fontWeight: 'normal',
					fontFamily: 'Arial, sans-serif',
					textAnchor: 'middle',
          dominantBaseline: 'middle',
          background: {
            fill: '#ffffff'
          }
				}
			}
		})

		// methods
		const initFlow = () => {
			const lfInstance = new LogicFlow({
				...config,
				container: document.querySelector('#flow')
			})
			lf.value = lfInstance

			registerCircle(lf.value)
			registerRect(lf.value)
			registerDiamond(lf.value)
			registerUserTask(lf.value)

			lf.value.setPatternItems([
				{
					text: '选区',
					label: '选区',
					icon:
						'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAYAAAH6ji2bAAAABGdBTUEAALGPC/xhBQAAAOVJREFUOBGtVMENwzAIjKP++2026ETdpv10iy7WFbqFyyW6GBywLCv5gI+Dw2Bluj1znuSjhb99Gkn6QILDY2imo60p8nsnc9bEo3+QJ+AKHfMdZHnl78wyTnyHZD53Zzx73MRSgYvnqgCUHj6gwdck7Zsp1VOrz0Uz8NbKunzAW+Gu4fYW28bUYutYlzSa7B84Fh7d1kjLwhcSdYAYrdkMQVpsBr5XgDGuXwQfQr0y9zwLda+DUYXLaGKdd2ZTtvbolaO87pdo24hP7ov16N0zArH1ur3iwJpXxm+v7oAJNR4JEP8DoAuSFEkYH7cAAAAASUVORK5CYII=',
					callback: () => {
						lf.value.updateEditConfig({
							stopMoveGraph: true
						})
					}
				},
				{
					type: 'circle',
					text: '开始',
					label: '开始',
					icon:
						'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAYAAAH6ji2bAAAABGdBTUEAALGPC/xhBQAAAnBJREFUOBGdVL1rU1EcPfdGBddmaZLiEhdx1MHZQXApraCzQ7GKLgoRBxMfcRELuihWKcXFRcEWF8HBf0DdDCKYRZpnl7p0svLe9Zzbd29eQhTbC8nv+9zf130AT63jvooOGS8Vf9Nt5zxba7sXQwODfkWpkbjTQfCGUd9gIp3uuPP8bZ946g56dYQvnBg+b1HB8VIQmMFrazKcKSvFW2dQTxJnJdQ77urmXWOMBCmXM2Rke4S7UAW+/8ywwFoewmBps2tu7mbTdp8VMOkIRAkKfrVawalJTtIliclFbaOBqa0M2xImHeVIfd/nKAfVq/LGnPss5Kh00VEdSzfwnBXPUpmykNss4lUI9C1ga+8PNrBD5YeqRY2Zz8PhjooIbfJXjowvQJBqkmEkVnktWhwu2SM7SMx7Cj0N9IC0oQXRo8xwAGzQms+xrB/nNSUWVveI48ayrFGyC2+E2C+aWrZHXvOuz+CiV6iycWe1Rd1Q6+QUG07nb5SbPrL4426d+9E1axKjY3AoRrlEeSQo2Eu0T6BWAAr6COhTcWjRaYfKG5csnvytvUr/WY4rrPMB53Uo7jZRjXaG6/CFfNMaXEu75nG47X+oepU7PKJvvzGDY1YLSKHJrK7vFUwXKkaxwhCW3u+sDFMVrIju54RYYbFKpALZAo7sB6wcKyyrd+aBMryMT2gPyD6GsQoRFkGHr14TthZni9ck0z+Pnmee460mHXbRAypKNy3nuMdrWgVKj8YVV8E7PSzp1BZ9SJnJAsXdryw/h5ctboUVi4AFiCd+lQaYMw5z3LGTBKjLQOeUF35k89f58Vv/tGh+l+PE/wG0rgfIUbZK5AAAAABJRU5ErkJggg=='
				},
				{
					type: 'userTask',
					text: '用户任务',
					label: '用户任务',
					icon:
						'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABMAAAATCAYAAAEFVwZaAAAABGdBTUEAALGPC/xhBQAAAqlJREFUOBF9VM9rE0EUfrMJNUKLihGbpLGtaCOIR8VjQMGDePCgCCIiCNqzCAp2MyYUCXhUtF5E0D+g1t48qAd7CCLqQUQKEWkStcEfVGlLdp/fm3aW2QQdyLzf33zz5m2IsAZ9XhDpyaaIZkTS4ASzK41TFao88GuJ3hsr2pAbipHxuSYyKRugagICGANkfFnNh3HeE2N0b3nN2cgnpcictw5veJIzxmDamSlxxQZicq/mflxhbaH8BLRbuRwNtZp0JAhoplVRUdzmCe/vO27wFuuA3S5qXruGdboy5/PRGFsbFGKo/haRtQHIrM83bVeTrOgNhZReWaYGnE4aUQgTJNvijJFF4jQ8BxJE5xfKatZWmZcTQ+BVgh7s8SgPlCkcec4mGTmieTP4xd7PcpIEg1TX6gdeLW8rTVMVLVvb7ctXoH0Cydl2QOPJBG21STE5OsnbweVYzAnD3A7PVILuY0yiiyDwSm2g441r6rMSgp6iK42yqroI2QoXeJVeA+YeZSa47gZdXaZWQKTrG93rukk/l2Al6Kzh5AZEl7dDQy+JjgFahQjRopSxPbrbvK7GRe9ePWBo1wcU7sYrFZtavXALwGw/7Dnc50urrHJuTPSoO2IMV3gUQGNg87IbSOIY9BpiT9HV7FCZ94nPXb3MSnwHn/FFFE1vG6DTby+r31KAkUktB3Qf6ikUPWxW1BkXSPQeMHHiW0+HAd2GelJsZz1OJegCxqzl+CLVHa/IibuHeJ1HAKzhuDR+ymNaRFM+4jU6UWKXorRmbyqkq/D76FffevwdCp+jN3UAN/C9JRVTDuOxC/oh+EdMnqIOrlYteKSfadVRGLJFJPSB/ti/6K8f0CNymg/iH2gO/f0DwE0yjAFO6l8JaR5j0VPwPwfaYHqOqrCI319WzwhwzNW/aQAAAABJRU5ErkJggg==',
					cls: 'important-node',
					properties: {
						title: '用户任务',
						subtitle: '',
						description: ''
					}
				},
				{
					type: 'diamond',
					text: '条件判断',
					label: '条件判断',
					icon: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABUAAAAVCAYAAAHeEJUAAAAABGdBTUEAALGPC/xhBQAAAvVJREFUOBGNVEFrE0EU/mY3bQoiFlOkaUJrQUQoWMGePLX24EH0IIoHKQiCV0G8iE1covgLiqA/QTzVm1JPogc9tIJYFaQtlhQxqYjSpunu+L7JvmUTU3AgmTfvffPNN++9WSA1DO182f6xwILzD5btfAoQmwL5KJEwiQyVbSVZ0IgRyV6PTpIJ81E5ZvqfHQR0HUOBHW4L5Et2kQ6Zf7iAOhTFAA8s0pEP7AXO1uAA52SbqGk6h/6J45LaLhO64ByfcUzM39V7ZiAdS2yCePPEIQYvTUHqM/n7dgQNfBKWPjpF4ISk8q3J4nB11qw6X8l+FsF3EhlkEMfrjIer3wJTLwS2aCNcj4DbGxXTw00JmAuO+Ni6bBxVUCvS5d9aa04+so4pHW5jLTywuXAL7jJ+D06sl82Sgl2JuVBQn498zkc2bGKxULHjCnSMadBKYDYYHAtsby1EQ5lNGrQd4Y3v4Zo0XdGEmDno46yCM9Tk+RiJmUYHS/aXHPNTcjxcbTFna000PFJHIVZ5lFRqRpJWk9/+QtlOUYJj9HG5pVFEU7zqIYDVsw2s+AJaD8wTd2umgSCCyUxgGsS1Y6TBwXQQTFuZaHcd8gAGioE90hlsY+wMcs30RduYtxanjMGal8H5dMW67dmT1JFtYUEe8LiQLRsPZ6IIc7A4J5tqco3T0pnv/4u0kyzrYUq7gASuEyI8VXKvB9Odytv6jS/PNaZBln0nioJG/AVQRZvApOdhjj3Jt8QC8Im09SafwdBdvIpztpxWxpeKCC+EsFdS8DCyuCn2munFpL7ctHKp+Xc5cMybeIyMAN33SPL3ZR9QV1XVwLyzHm6Iv0/yeUuUb7PPlZC4D4HZkeu6dpF4v9j9MreGtMbxMMRLIcjJic9yHi7WQ3yVKzZVWUr5UrViJvn1FfUlwe/KYVfYyWRLSGNu16hR01U9IacajXPei0wx/5BqgInvJN+MMNtNme7ReU9SBbgntovn0kKHpFg7UogZvaZiOue/q1SBo9ktHzQAAAAASUVORK5CYII=',
					cls: 'important-node'
				},
				{
					type: 'circle',
					text: '结束',
					label: '结束',
					icon:
						'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAYAAAH6ji2bAAAABGdBTUEAALGPC/xhBQAAA1BJREFUOBFtVE1IVUEYPXOf+tq40Y3vPcmFIdSjIorWoRG0ERWUgnb5FwVhYQSl72oUoZAboxKNFtWiwKRN0M+jpfSzqJAQclHo001tKkjl3emc8V69igP3znzfnO/M9zcDcKT67azmjYWTwl9Vn7Vumeqzj1DVb6cleQY4oAVnIOPb+mKAGxQmKI5CWNJ2aLPatxWa3aB9K7/fB+/Z0jUF6TmMlFLQqrkECWQzOZxYGjTlOl8eeKaIY5yHnFn486xBustDjWT6dG7pmjHOJd+33t0iitTPkK6tEvjxq4h2MozQ6WFSX/LkDUGfFwfhEZj1Auz/U4pyAi5Sznd7uKzznXeVHlI/Aywmk6j7fsUsEuCGADrWARXXwjxWQsUbIupDHJI7kF5dRktg0eN81IbiZXiTESic50iwS+t1oJgL83jAiBupLDCQqwziaWSoAFSeIR3P5Xv5az00wyIn35QRYTwdSYbz8pH8fxUUAtxnFvYmEmgI0wYXUXcCCSpeEVpXlsRhBnCEATxWylL9+EKCAYhe1NGstUa6356kS9NVvt3DU2fd+Wtbm/+lSbylJqsqkSm9CRhvoJVlvKPvF1RKY/FcPn5j4UfIMLn8D4UYb54BNsilTDXKnF4CfTobA0FpoW/LSp306wkXM+XaOJhZaFkcNM82ASNAWMrhrUbRfmyeI1FvRBTpN06WKxa9BK0o2E4Pd3zfBBEwPsv9sQBnmLVbLEIZ/Xe9LYwJu/Er17W6HYVBc7vmuk0xUQ+pqxdom5Fnp55SiytXLPYoMXNM4u4SNSCFWnrVIzKG3EGyMXo6n/BQOe+bX3FClY4PwydVhthOZ9NnS+ntiLh0fxtlUJHAuGaFoVmttpVMeum0p3WEXbcll94l1wM/gZ0Ccczop77VvN2I7TlsZCsuXf1WHvWEhjO8DPtyOVg2/mvK9QqboEth+7pD6NUQC1HN/TwvydGBARi9MZSzLE4b8Ru3XhX2PBxf8E1er2A6516o0w4sIA+lwURhAON82Kwe2iDAC1Watq4XHaGQ7skLcFOtI5lDxuM2gZe6WFIotPAhbaeYlU4to5cuarF1QrcZ/lwrLaCJl66JBocYZnrNlvm2+MBCTmUymPrYZVbjdlr/BxlMjmNmNI3SAAAAAElFTkSuQmCC'
				}
			])
			lf.value.render()
			eventFlow()
		}

		const eventFlow = () => {
			// 节点点击
			lf.value.on('node:click', ({ data }) => {
				emit('node-click', data)
      })

      // 边双击事件 - 修正事件名拼写
      lf.value.on('edge:click', ({ data }) => {
        console.log(111,data)
				emit('edge-click', data)
      })
      // lf.value.on('edge:dbclick', ({ data }) => {
      //   console.log(111,data)
			// 	emit('edge-dblclick', data)
			// })

			lf.value.on('connection:not-allowed', (data) => {
				message.error(data.msg)
			})
			// 画布点击
			lf.value.on('blank:click', (e) => {
				emit('blank-click', e)
			})
		}

		// 修正方法名拼写错误
		// const updateNodeEdgeText = (id, val) => {
		// 	lf.value.updateText(id, val)
		// }

		// 新增：专门用于更新边文字的方法
		const updateEdgeText = (edgeId, text) => {
			const edgeData = lf.value.getEdgeData(edgeId)
			if (edgeData) {
				lf.value.setEdgeData({
					...edgeData,
					text: text
				})
			}
		}

		// 新增：获取边数据的方法
		const getEdgeData = (edgeId) => {
			return lf.value.getEdgeData(edgeId)
		}

		// 新增：设置边文字样式的方法
		// const setEdgeTextStyle = (styleConfig) => {
		// 	if (lf.value) {
		// 		lf.value.setTheme({
		// 			edgeText: {
		// 				fontSize: styleConfig.fontSize || 12,
		// 				fill: styleConfig.color || '#333333',
		// 				fontWeight: styleConfig.fontWeight || 'normal',
		// 				fontFamily: styleConfig.fontFamily || 'Microsoft YaHei, Arial, sans-serif',
		// 				textAnchor: 'middle',
		// 				dominantBaseline: 'middle'
		// 			}
		// 		})
		// 	}
		// }

		const getFlowData = () => {
			return lf.value.getGraphData()
		}

		// 💾 保存为JSON文件
		const saveAsJson = async () => {
			if (!lf.value) {
				message.error('流程图未初始化')
				return
			}

			saving.value = true
			try {
				const flowData = lf.value.getGraphData()
				const dataStr = JSON.stringify(flowData, null, 2)
				const blob = new Blob([dataStr], { type: 'application/json' })
				const url = URL.createObjectURL(blob)

				const link = document.createElement('a')
				link.href = url
				link.download = `流程图_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.json`
				document.body.appendChild(link)
				link.click()
				document.body.removeChild(link)
				URL.revokeObjectURL(url)

				message.success('流程图已保存为JSON文件')
			} catch (error) {
				console.error('保存失败:', error)
				message.error('保存失败，请重试')
			} finally {
				saving.value = false
			}
		}

		// 💾 保存到本地存储
		const saveToLocalStorage = async () => {
			if (!lf.value) {
				message.error('流程图未初始化')
				return
			}

			saving.value = true
			try {
				const flowData = lf.value.getGraphData()
				const saveData = {
					data: flowData,
					timestamp: new Date().toISOString(),
					version: '1.0'
				}
				localStorage.setItem('logicflow_data', JSON.stringify(saveData))
				message.success('流程图已保存到本地存储')
			} catch (error) {
				console.error('保存到本地存储失败:', error)
				message.error('保存失败，请重试')
			} finally {
				saving.value = false
			}
		}

		// 📷 导出为图片
		const exportAsImage = async () => {
			if (!lf.value) {
				message.error('流程图未初始化')
				return
			}

			exporting.value = true
			try {
				// 方法1: 尝试使用LogicFlow的内置方法
				if (lf.value.getSnapshot) {
					const canvas = await lf.value.getSnapshot()
					const link = document.createElement('a')
					link.download = `流程图_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.png`
					link.href = canvas.toDataURL()
					document.body.appendChild(link)
					link.click()
					document.body.removeChild(link)
					message.success('图片导出成功')
					return
				}

				// 方法2: SVG导出方案
				const flowElement = document.querySelector('#flow svg')
				if (flowElement) {
					const svgData = new XMLSerializer().serializeToString(flowElement)
					const canvas = document.createElement('canvas')
					const ctx = canvas.getContext('2d')
					const img = new Image()

					// 设置canvas尺寸
					const svgRect = flowElement.getBoundingClientRect()
					canvas.width = svgRect.width
					canvas.height = svgRect.height

					img.onload = () => {
						ctx.fillStyle = 'white'
						ctx.fillRect(0, 0, canvas.width, canvas.height)
						ctx.drawImage(img, 0, 0)

						const link = document.createElement('a')
						link.download = `流程图_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.png`
						link.href = canvas.toDataURL('image/png')
						document.body.appendChild(link)
						link.click()
						document.body.removeChild(link)
						message.success('图片导出成功')
					}

					img.onerror = () => {
						message.error('图片导出失败')
					}

					const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
					const url = URL.createObjectURL(svgBlob)
					img.src = url
					return
				}

				throw new Error('找不到可导出的图形元素')

			} catch (error) {
				console.error('导出图片失败:', error)
				message.warning('图片导出功能需要html2canvas库支持，当前使用JSON保存功能')
			} finally {
				exporting.value = false
			}
		}

		// 📂 从本地存储加载
		const loadFromLocalStorage = () => {
			try {
				const savedData = localStorage.getItem('logicflow_data')
				if (!savedData) {
					message.warning('本地存储中没有找到保存的流程图数据')
					return
				}

				const parsedData = JSON.parse(savedData)
				if (parsedData.data && lf.value) {
					lf.value.render(parsedData.data)
					message.success(`已加载保存于 ${new Date(parsedData.timestamp).toLocaleString()} 的流程图`)
				}
			} catch (error) {
				console.error('从本地存储加载失败:', error)
				message.error('加载失败，数据可能已损坏')
			}
		}

		// 📁 从JSON文件加载
		const loadFromFile = (file) => {
			const reader = new FileReader()
			reader.onload = (e) => {
				try {
					const flowData = JSON.parse(e.target.result)
					if (lf.value) {
						lf.value.render(flowData)
						message.success('流程图加载成功')
					}
				} catch (error) {
					console.error('解析JSON文件失败:', error)
					message.error('文件格式错误，请选择有效的JSON文件')
				}
			}
			reader.readAsText(file)
			return false // 阻止上传
		}

		// 🧹 清空画布
		const clearData = () => {
			if (lf.value) {
				lf.value.render({})
				message.success('画布已清空')
			}
		}

		// 👁️ 查看数据
		const viewData = () => {
			if (lf.value) {
				const data = lf.value.getGraphData()
				currentData.value = JSON.stringify(data, null, 2)
				dataVisible.value = true
			}
		}

		const updateNodeContent = (nodeId, content) => {
			const nodeData = lf.value.getNodeData(nodeId)
			// console.log(122,nodeId)
			// console.log(333,nodeData)
			if (nodeData) {
				lf.value.setNodeData({
					...nodeData,
					properties: {
						...nodeData.properties,
						...content
					}
				})
			}
		}

		// lifecycle
		onMounted(() => {
			initFlow()
		})

		return {
			lf,
			config,
			saving,
			exporting,

			initFlow,
			getFlowData,
			eventFlow,
			updateNodeContent,
			updateEdgeText,
			getEdgeData,
			// 保存相关方法
			saveAsJson,
			saveToLocalStorage,
			exportAsImage,
			loadFromLocalStorage,
			loadFromFile,
			clearData,
			viewData,
			dataVisible,
			currentData
			// setEdgeTextStyle
		}
	}
}
</script>

<style lang="less" scoped>
// 工具栏样式
.flow-toolbar {
	padding: 12px;
	background: #fafafa;
	border-bottom: 1px solid #e8e8e8;
	display: flex;
	gap: 8px;
	flex-wrap: wrap;
	align-items: center;

	.ant-btn {
		display: flex;
		align-items: center;
		gap: 4px;
	}
}

#flow {
	height: calc(100vh - 108px - 49px); // 减去工具栏高度
}

// LogicFlow 边文字样式自定义
:deep(.lf-edge-text) {
	font-size: 12px;
	fill: #333333;
	font-weight: 500;
	font-family: 'Microsoft YaHei', Arial, sans-serif;
}

// 边文字背景框样式
:deep(.lf-edge-text-bg) {
	fill: rgba(255, 255, 255, 0.9);
	stroke: #e0e0e0;
	stroke-width: 1;
	rx: 4;
	ry: 4;
}

// 鼠标悬停时的边文字样式
:deep(.lf-edge-text:hover) {
	fill: #187DFF;
	font-weight: 600;
}

// 选中状态的边文字样式
:deep(.lf-edge-selected .lf-edge-text) {
	fill: #187DFF;
	font-weight: 600;
}
</style>
