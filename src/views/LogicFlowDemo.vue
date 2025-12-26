<template>
  <div class="logic-flow-demo">
    <div class="demo-header">
      <h2>LogicFlow 流程图编辑器</h2>
      <p>支持完整的保存和加载功能的流程图编辑器</p>
    </div>

    <div class="demo-content">
      <LogicFlow
        ref="logicFlowRef"
        @node-click="handleNodeClick"
        @blank-click="handleBlankClick"
        @edge-click="handleEdgeClick"
      />
    </div>

    <!-- 操作面板 -->
    <div class="demo-panel">
      <a-card title="操作面板" size="small">
        <a-space direction="vertical" style="width: 100%">
          <a-button @click="clearCanvas" danger>
            <template #icon><ClearOutlined /></template>
            清空画布
          </a-button>

          <a-button @click="fitView">
            <template #icon><ExpandOutlined /></template>
            适配视图
          </a-button>

          <a-button @click="getNodeCount">
            <template #icon><NodeIndexOutlined /></template>
            节点统计
          </a-button>
        </a-space>
      </a-card>

      <!-- 事件日志 -->
      <a-card title="事件日志" size="small" style="margin-top: 16px">
        <div class="event-log">
          <div
            v-for="(log, index) in eventLogs"
            :key="index"
            class="log-item"
            :class="log.type"
          >
            <span class="timestamp">{{ log.timestamp }}</span>
            <span class="message">{{ log.message }}</span>
          </div>
        </div>
      </a-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'
import {
  ClearOutlined,
  ExpandOutlined,
  NodeIndexOutlined
} from '@ant-design/icons-vue'
import LogicFlow from '@/components/LogicFlow/index.vue'

// 组件引用
const logicFlowRef = ref(null)

// 事件日志
const eventLogs = ref([])

// 添加日志
const addLog = (message, type = 'info') => {
  eventLogs.value.unshift({
    timestamp: new Date().toLocaleTimeString(),
    message,
    type
  })

  // 只保留最近20条日志
  if (eventLogs.value.length > 20) {
    eventLogs.value = eventLogs.value.slice(0, 20)
  }
}

// 事件处理
const handleNodeClick = (data) => {
  addLog(`点击节点: ${data.text || data.type} (ID: ${data.id})`, 'success')
  console.log('节点点击:', data)
}

const handleBlankClick = (e) => {
  addLog('点击画布空白区域', 'info')
  console.log('画布点击:', e)
}

const handleEdgeClick = (data) => {
  addLog(`点击连线: ${data.text || '无标题'} (ID: ${data.id})`, 'warning')
  console.log('边点击:', data)
}

// 操作方法
const clearCanvas = () => {
  if (logicFlowRef.value?.lf) {
    logicFlowRef.value.lf.clearData()
    addLog('画布已清空', 'info')
    message.success('画布已清空')
  }
}

const fitView = () => {
  if (logicFlowRef.value?.lf) {
    logicFlowRef.value.lf.fitView()
    addLog('视图已适配', 'info')
    message.success('视图已适配')
  }
}

const getNodeCount = () => {
  if (logicFlowRef.value?.lf) {
    const data = logicFlowRef.value.getFlowData()
    const nodeCount = data.nodes?.length || 0
    const edgeCount = data.edges?.length || 0

    addLog(`统计结果: ${nodeCount} 个节点, ${edgeCount} 条连线`, 'success')
    message.info(`当前流程图包含 ${nodeCount} 个节点和 ${edgeCount} 条连线`)
  }
}
</script>

<style lang="less" scoped>
.logic-flow-demo {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
}

.demo-header {
  padding: 16px 24px;
  background: white;
  border-bottom: 1px solid #e8e8e8;

  h2 {
    margin: 0 0 8px 0;
    color: #1890ff;
  }

  p {
    margin: 0;
    color: #666;
  }
}

.demo-content {
  flex: 1;
  display: flex;
  background: white;
  position: relative;
}

.demo-panel {
  width: 280px;
  padding: 16px;
  background: #fafafa;
  border-left: 1px solid #e8e8e8;
  overflow-y: auto;
}

.event-log {
  max-height: 300px;
  overflow-y: auto;

  .log-item {
    padding: 4px 8px;
    margin-bottom: 4px;
    border-radius: 4px;
    font-size: 12px;
    line-height: 1.4;

    &.info {
      background: #e6f7ff;
      border-left: 3px solid #1890ff;
    }

    &.success {
      background: #f6ffed;
      border-left: 3px solid #52c41a;
    }

    &.warning {
      background: #fffbe6;
      border-left: 3px solid #faad14;
    }

    .timestamp {
      color: #666;
      margin-right: 8px;
    }

    .message {
      color: #333;
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .logic-flow-demo {
    .demo-content {
      flex-direction: column;
    }

    .demo-panel {
      width: 100%;
      max-height: 200px;
    }
  }
}
</style>
