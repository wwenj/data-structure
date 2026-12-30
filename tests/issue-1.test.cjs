const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

// LinkedList 定义在 init 内，从示例打印的实例取得真实构造函数。
function loadLinkedList () {
  const filename = path.join(__dirname, '../src/components/单链表/index.vue')
  const source = fs.readFileSync(filename, 'utf8')
  const script = source.match(/<script>([\s\S]*?)<\/script>/)[1]
  const output = []
  const errors = []
  const sandbox = {
    module: { exports: {} },
    console: { log: value => output.push(value), error: value => errors.push(value) }
  }
  vm.runInNewContext(script.replace(/export default/, 'module.exports ='), sandbox, { filename })
  const component = sandbox.module.exports
  component.mounted.call({ ...component.methods })
  const example = output.find(value => value && typeof value.findPrev === 'function')
  return { LinkedList: example.constructor, errors }
}

const { LinkedList, errors } = loadLinkedList()

function elements (list) {
  return Array.from(list.display(), node => node.element)
}

test('空表未命中时返回 null 而不是头节点', () => {
  const list = new LinkedList()
  assert.equal(list.findPrev('B'), null)
})

test('只有 A 时查找 B 不应返回尾节点 A', () => {
  const list = new LinkedList('A')
  assert.equal(list.findPrev('B'), null)
})

test('多节点未命中时返回 null 且不改变链表', () => {
  const list = new LinkedList('A', 'B', 'C')
  const prev = list.findPrev('D')
  assert.equal(list.size(), 3)
  assert.deepEqual(elements(list), ['A', 'B', 'C'])
  assert.equal(prev, null)
})

test('首元素的前驱是头节点', () => {
  const list = new LinkedList('A', 'B')
  const prev = list.findPrev('A')
  assert.equal(prev, list._head)
  assert.equal(prev.next, list.find('A'))
})

test('中间和末尾元素返回各自的直接前驱', () => {
  const list = new LinkedList('A', 'B', 'C')
  assert.equal(list.findPrev('B'), list.find('A'))
  assert.equal(list.findPrev('C'), list.find('B'))
  assert.equal(list.findPrev('C').next.element, 'C')
})

test('重复元素返回第一次命中的前驱', () => {
  const list = new LinkedList('A', 'B', 'C')
  list.push('B')
  assert.equal(list.findPrev('B'), list._head.next)
})

test('删除不存在的元素只报错，不改变链表', () => {
  const list = new LinkedList('A', 'C')
  assert.doesNotThrow(() => list.remove('B'))
  assert.deepEqual(errors, ['remove error：链表中不存在「B」节点'])
  assert.deepEqual(elements(list), ['A', 'C'])
  assert.equal(list.size(), 2)
})

test('删除首元素和中间元素后保留正确的链接', () => {
  const list = new LinkedList('A', 'B', 'C', 'D')
  list.remove('A')
  assert.deepEqual(elements(list), ['B', 'C', 'D'])
  list.remove('C')
  assert.deepEqual(elements(list), ['B', 'D'])
  assert.equal(list.size(), 2)
})
