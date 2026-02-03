export interface TreeItem {
  id: string | number
  parent: string | number | null
  label: string
}

export class TreeStore {
  private items: Map<string | number, TreeItem>
  private children: Map<string | number, TreeItem[]>

  constructor(items: TreeItem[]) {
    this.items = new Map()
    this.children = new Map()

    for (const item of items) {
      this.addItem(item)
    }
  }

  getAll(): TreeItem[] {
    return Array.from(this.items.values())
  }

  getItem(id: string | number): TreeItem | undefined {
    return this.items.get(id)
  }

  getChildren(id: string | number): TreeItem[] {
    return this.children.get(id) || []
  }

  getAllParents(id: string | number): TreeItem[] {
    if (!this.getItem(id)) return []
    const result: TreeItem[] = []
    let currentItem: TreeItem | undefined = this.getItem(id)
    while (currentItem) {
      result.push(currentItem)
      if (currentItem.parent === null) break
      currentItem = this.getItem(currentItem.parent)
    }
    return result
  }

  getAllChildren(id: string | number): TreeItem[] {
    if (!this.getItem(id)) return []
    const result: TreeItem[] = [this.getItem(id)!]
    const stack: TreeItem[] = [...this.getChildren(id)]
    while (stack.length > 0) {
      const current = stack.shift()
      if (current) {
        result.push(current)
        const childs = this.getChildren(current.id)
        if (childs.length > 0) {
          stack.push(...childs)
        }
      }
    }
    return result
  }

  addItem(item: TreeItem): void {
    this.items.set(item.id, item)
    if (item.parent !== null) {
      if (!this.children.has(item.parent)) {
        this.children.set(item.parent, [])
      }
      this.children.get(item.parent)!.push(item)
    }
  }

  removeItem(id: string | number): void {
    const itemToRemove = this.getItem(id)
    if (!itemToRemove) return

    if (itemToRemove.parent !== null) {
      const parentChildren = this.children.get(itemToRemove.parent)
      if (parentChildren) {
        const newChildren = parentChildren.filter((child) => child.id !== id)
        if (newChildren.length > 0) {
          this.children.set(itemToRemove.parent, newChildren)
        } else {
          this.children.delete(itemToRemove.parent)
        }
      }
    }

    const allItemsToDelete = this.getAllChildren(id)
    for (const item of allItemsToDelete) {
      this.items.delete(item.id)
      this.children.delete(item.id)
    }
  }

  updateItem(updatedItem: TreeItem): void {
    const currentItem = this.getItem(updatedItem.id)
    if (!currentItem) return
    if (updatedItem.parent !== currentItem.parent) {
      if (currentItem.parent !== null) {
        const oldParentChildren = this.children.get(currentItem.parent)
        if (oldParentChildren) {
          const filtered = oldParentChildren.filter((child) => child.id !== currentItem.id)
          if (filtered.length > 0) {
            this.children.set(currentItem.parent, filtered)
          } else {
            this.children.delete(currentItem.parent)
          }
        }
      }

      if (updatedItem.parent !== null) {
        if (!this.children.has(updatedItem.parent)) {
          this.children.set(updatedItem.parent, [])
        }
        this.children.get(updatedItem.parent)!.push(currentItem)
      }
    }

    currentItem.label = updatedItem.label
    currentItem.parent = updatedItem.parent
  }
}
