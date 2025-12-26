# LogicFlow 流程图组件

一个基于 LogicFlow 的 Vue3 流程图编辑组件，支持完整的保存和加载功能。

## 功能特性

### 🎯 核心功能
- ✅ 拖拽创建节点（开始、节点、条件判断、结束）
- ✅ 连线操作和边文字编辑
- ✅ 选区工具和框选功能
- ✅ 右键菜单和控制面板

### 💾 保存功能
- ✅ **保存为JSON文件** - 导出流程图数据为JSON格式
- ✅ **保存到本地存储** - 将数据保存到浏览器localStorage
- ✅ **导出为图片** - 导出流程图为PNG图片
- ✅ **加载本地数据** - 从localStorage恢复流程图
- ✅ **加载JSON文件** - 从本地JSON文件导入流程图

## 使用方法

### 基础用法
```vue
<template>
  <div>
    <LogicFlow 
      @node-click="handleNodeClick"
      @blank-click="handleBlankClick"
      @edge-click="handleEdgeClick"
    />
  </div>
</template>

<script setup>
import LogicFlow from '@/components/LogicFlow/index.vue'

const handleNodeClick = (data) => {
  console.log('节点点击:', data)
}

const handleBlankClick = (e) => {
  console.log('画布点击:', e)
}

const handleEdgeClick = (data) => {
  console.log('边点击:', data)
}
</script>
```

### 工具栏功能

| 按钮 | 功能 | 说明 |
|------|------|------|
| 💾 保存为JSON | 导出流程图数据 | 下载JSON格式的流程图文件 |
| 💾 保存到本地 | 本地存储 | 保存到浏览器localStorage |
| 📷 导出图片 | 图片导出 | 导出PNG格式图片 |
| 📂 加载本地数据 | 加载数据 | 从localStorage加载保存的数据 |
| 📁 加载JSON文件 | 文件导入 | 选择JSON文件导入流程图 |

### 编程接口

组件暴露了以下方法供外部调用：

```javascript
// 获取流程图数据
const flowData = logicFlowRef.value.getFlowData()

// 更新节点内容
logicFlowRef.value.updateNodeContent(nodeId, {
  title: '新标题',
  subtitle: '副标题', 
  description: '描述信息'
})

// 更新边文字
logicFlowRef.value.updateEdgeText(edgeId, '新文字')

// 获取边数据
const edgeData = logicFlowRef.value.getEdgeData(edgeId)
```

## 数据格式

### 保存的JSON数据结构
```json
{
  "nodes": [
    {
      "id": "node_1",
      "type": "rect",
      "x": 100,
      "y": 200,
      "text": "节点文字",
      "properties": {
        "title": "标题",
        "subtitle": "副标题",
        "description": "描述"
      }
    }
  ],
  "edges": [
    {
      "id": "edge_1",
      "type": "polyline",
      "sourceNodeId": "node_1",
      "targetNodeId": "node_2",
      "text": "连线文字"
    }
  ]
}
```

### 本地存储数据结构
```json
{
  "data": { /* 流程图数据 */ },
  "timestamp": "2024-01-01T12:00:00.000Z",
  "version": "1.0"
}
```

## 自定义配置

### 样式配置
组件支持通过修改 `config` 对象来自定义样式：

```javascript
const config = reactive({
  // 视图配置
  stopScrollGraph: true,    // 禁止滚动
  stopZoomGraph: true,      // 禁止缩放
  snapline: true,           // 对齐线
  
  // 网格配置
  grid: {
    type: 'dot',           // 网格类型
    size: 10               // 网格大小
  },
  
  // 节点样式
  style: {
    rect: {
      width: 120,
      height: 60,
      radius: 6,
      stroke: '#187DFF',
      fill: '#f8f9fa'
    }
    // ... 其他样式配置
  }
})
```

### 节点类型
- `circle` - 圆形节点（开始/结束）
- `rect` - 矩形节点（普通节点）
- `diamond` - 菱形节点（条件判断）

## 扩展功能

### 图片导出增强
如需更好的图片导出效果，可以安装 `html2canvas`：

```bash
npm install html2canvas
```

然后在组件中引入：
```javascript
import html2canvas from 'html2canvas'
```

### 自定义节点
可以通过 `registerNode` 文件夹下的文件来自定义节点样式和行为。

## 注意事项

1. **浏览器兼容性**：需要支持 ES6+ 和 Canvas API
2. **数据持久化**：localStorage 有存储大小限制（通常5-10MB）
3. **图片导出**：SVG导出在某些复杂样式下可能不完整
4. **文件安全**：上传的JSON文件会被解析，请确保文件来源可信

## 故障排除

### 常见问题

**Q: 图片导出失败？**
A: 检查浏览器是否支持Canvas API，或考虑安装html2canvas库

**Q: 保存的数据丢失？**
A: 检查浏览器是否禁用了localStorage，或存储空间是否已满

**Q: JSON文件加载失败？**
A: 确保JSON文件格式正确，符合LogicFlow的数据结构

**Q: 节点样式不生效？**
A: 检查CSS样式是否被正确加载，确认样式优先级

## 更新日志

### v1.0.0
- ✅ 基础流程图编辑功能
- ✅ 完整的保存和加载系统
- ✅ 多种导出格式支持
- ✅ 响应式工具栏界面 
