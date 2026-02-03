<script lang="ts" setup>
import { ref } from 'vue'
import { AgGridVue } from 'ag-grid-vue3'
import { TreeStore, type TreeItem } from '@/classes/TreeStore.ts'

const { items } = defineProps<{
  items: TreeItem[]
}>()

const store = new TreeStore(items)

const rowData = ref<TreeItem[]>(store.getAll())

const columnDefs = ref([
  {
    headerName: '№ п/п',
    width: 30,
    suppressMenu: true,
    valueGetter: (params: any) => {
      if (!params.data) return ''
      return params.node.rowIndex + 1
    },
    cellStyle: (params: any) => {
      return { fontWeight: 'bold' }
    },
  },
  {
    headerName: 'Категория',
    showRowGroup: true,
    cellRenderer: 'agGroupCellRenderer',
    cellRendererParams: {
      suppressCount: true,
    },
    valueGetter: (params: any) => {
      if (!params.data) return ''
      return params.node.group ? 'Группа' : 'Элемент'
    },
    cellStyle: (params: any) => {
      return params.node.group ? { fontWeight: 'bold' } : null
    },
  },
  {
    field: 'label',
    headerName: 'Наименование',
    cellStyle: (params: any) => {
      return params.node.group ? { fontWeight: 'bold' } : null
    },
  },
])

const defaultColDef = {
  flex: 1,
  resizable: true,
  sortable: true,
}

const getDataPath = (data: TreeItem) => {
  const parentsChain = store.getAllParents(data.id)
  const pathFromRoot = parentsChain.reverse()
  return pathFromRoot.map((item) => item.id.toString())
}

const onGridReady = (params: any) => {
  params.api.sizeColumnsToFit()
}
</script>

<template>
  <div class="tree-grid-wrapper">
    <ag-grid-vue
      class="tree-grid"
      :columnDefs="columnDefs"
      :defaultColDef="defaultColDef"
      :rowData="rowData"
      :treeData="true"
      :groupDisplayType="'custom'"
      :animateRows="true"
      :groupDefaultExpanded="-1"
      :getDataPath="getDataPath"
      @grid-ready="onGridReady"
    >
    </ag-grid-vue>
  </div>
</template>

<style>
.tree-grid-wrapper {
  height: 100%;
  width: 100%;
}
.tree-grid {
  height: 100%;
  width: 100%;
}
</style>
