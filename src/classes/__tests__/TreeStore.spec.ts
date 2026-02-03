import { describe, it, expect, beforeEach } from 'vitest'
import { TreeStore, type TreeItem } from '../TreeStore'

const initialItems: TreeItem[] = [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064cee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064cee', label: 'Айтем 4' },
  { id: 5, parent: '91064cee', label: 'Айтем 5' },
  { id: 6, parent: '91064cee', label: 'Айтем 6' },
  { id: 7, parent: 4, label: 'Айтем 8' },
  { id: 8, parent: 4, label: 'Айтем 9' },
]

describe('Класс TreeStore', () => {
  let store: TreeStore
  beforeEach(() => {
    const itemsCopy = JSON.parse(JSON.stringify(initialItems))
    store = new TreeStore(itemsCopy)
  })

  describe('Инициализация и получение данных', () => {
    it('должен правильно инициализироваться и возвращать все элементы', () => {
      expect(store.getAll()).toHaveLength(8)
    })

    it('должен возвращать конкретный элемент по его id', () => {
      const item = store.getItem('91064cee')
      expect(item).toBeDefined()
      expect(item?.label).toBe('Айтем 2')
    })

    it('должен возвращать undefined для несуществующего id', () => {
      expect(store.getItem(999)).toBeUndefined()
    })

    it('должен правильно возвращать прямых дочерних элементов', () => {
      const children = store.getChildren('91064cee')
      expect(children).toHaveLength(3)
      expect(children.map((i) => i.id)).toEqual([4, 5, 6])
    })

    it('должен возвращать пустой массив, если у элемента нет дочерних', () => {
      const children = store.getChildren(7) // Листовой элемент
      expect(children).toEqual([])
    })
  })

  describe('Метод getAllParents (цепочка вверх)', () => {
    it("должен возвращать правильный путь от глубокого элемента к корню'", () => {
      const parents = store.getAllParents(7)
      const ids = parents.map((i) => i.id)
      expect(ids).toEqual([7, 4, '91064cee', 1])
    })

    it('должен возвращать только сам элемент, если это корень', () => {
      const parents = store.getAllParents(1)
      expect(parents.map((i) => i.id)).toEqual([1])
    })

    it('должен возвращать пустой массив для некорректного id', () => {
      expect(store.getAllParents(9999)).toEqual([])
    })
  })

  describe('Метод getAllChildren (цепочка вниз)', () => {
    it('должен возвращать сам элемент и всех его вложенных потомков', () => {
      const result = store.getAllChildren(4)
      const ids = result.map((i) => i.id).sort()
      expect(ids).toEqual([4, 7, 8])
    })

    it('должен корректно находить потомков на разных уровнях вложенности', () => {
      const result = store.getAllChildren('91064cee')
      expect(result).toHaveLength(6)
      const ids = result.map((i) => i.id)
      expect(ids).toContain(7)
      expect(ids).toContain(4)
    })
  })

  describe('Метод addItem', () => {
    it('должен добавлять элемент и привязывать его к списку детей родителя', () => {
      const newItem: TreeItem = { id: 100, parent: 1, label: 'Новый элемент' }
      store.addItem(newItem)
      expect(store.getItem(100)).toBeDefined()
      const parentChildren = store.getChildren(1)
      expect(parentChildren.find((i) => i.id === 100)).toBeDefined()
    })
  })

  describe('Метод removeItem', () => {
    it('должен удалять элемент и всех его потомков (каскадное удаление)', () => {
      store.removeItem(4)

      expect(store.getItem(4)).toBeUndefined()
      expect(store.getItem(7)).toBeUndefined()
      expect(store.getItem(8)).toBeUndefined()
    })

    it('должен удалять элемент из списка детей его родителя', () => {
      store.removeItem(5)
      const parentChildren = store.getChildren('91064cee')
      expect(parentChildren.find((i) => i.id === 5)).toBeUndefined()
      expect(parentChildren).toHaveLength(2)
    })
  })

  describe('Метод updateItem', () => {
    it('должен обновлять наименование без изменения структуры', () => {
      store.updateItem({ id: 1, parent: null, label: 'Новый Label' })
      expect(store.getItem(1)?.label).toBe('Новый Label')
    })

    it('должен правильно перемещать элемент к другому родителю', () => {
      const itemToMove = { id: 7, parent: 1, label: 'Moved Item' }
      store.updateItem(itemToMove)
      const item = store.getItem(7)
      expect(item?.parent).toBe(1)

      const oldParentChildren = store.getChildren(4)
      expect(oldParentChildren.find((i) => i.id === 7)).toBeUndefined()

      const newParentChildren = store.getChildren(1)
      expect(newParentChildren.find((i) => i.id === 7)).toBeDefined()
    })

    it('должен игнорировать обновление, если элемента не существует', () => {
      // Просто проверяем, что не падает ошибка
      store.updateItem({ id: 9999, parent: null, label: 'Ghost' })
      expect(store.getAll().length).toBe(8)
    })
  })
})
