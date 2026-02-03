import { mount } from '@vue/test-utils'
import { describe, it, expect, vi } from 'vitest'
import TreeGrid from '../TreeGrid.vue'

const propsItems = [
  { id: 1, parent: null, label: 'Корень' },
  { id: 2, parent: 1, label: 'Ребенок' },
]

describe('Компонент TreeGrid', () => {
  it('должен рендерить обертку таблицы', () => {
    const wrapper = mount(TreeGrid, {
      props: {
        items: propsItems,
      },
    })
    expect(wrapper.find('.tree-grid-wrapper').exists()).toBe(true)
  })

  it('должен инициализировать AgGridVue', () => {
    const wrapper = mount(TreeGrid, {
      props: {
        items: propsItems,
      },
    })

    const grid = wrapper.findComponent({ name: 'AgGridVue' })
    expect(grid.exists()).toBe(true)
  })

  it('должен передавать правильные rowData', () => {
    const wrapper = mount(TreeGrid, {
      props: {
        items: propsItems,
      },
    })

    const grid = wrapper.findComponent({ name: 'AgGridVue' })
    expect(grid.props('rowData')).toHaveLength(2)
  })
})
