// Mock 数据生成器
// 自动生成商品、订单等模拟数据，数据真实合理，覆盖全部分类与状态

import { getStorage, setStorage } from './storage'

// 商品分类
export const CATEGORIES = ['手机数码', '电脑办公', '家用电器', '服饰鞋包', '美妆个护', '食品生鲜', '运动户外', '家居家装']

// 订单状态
export const ORDER_STATUS = {
  PENDING: '待付款',
  SHIPPED: '已发货',
  COMPLETED: '已完成',
  CANCELLED: '已取消'
}

// 商品状态
export const PRODUCT_STATUS = {
  ON: '上架',
  OFF: '下架'
}

// 商品图片：精致 SVG（三色渐变 + 专属emoji + 装饰几何 + 毛玻璃名称栏 + 分类标签 + 价格标签）
// 每个商品传入专属的 emoji 和渐变色，确保 30 个商品 30 张不同的图
function makeImage(category, name, price, emoji, colors, seed) {
  const [c1, c2, c3] = colors
  const shortName = name.length > 6 ? name.slice(0, 6) + '…' : name
  const priceText = '¥' + Math.round(price)
  // 每个商品装饰元素位置不同
  const deco1X = 20 + (seed * 17) % 140
  const deco1Y = 20 + (seed * 13) % 60
  const deco2X = 40 + (seed * 23) % 120
  const deco2Y = 100 + (seed * 19) % 50
  const emojiRotate = ((seed % 7) - 3) * 1.5

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <defs>
    <linearGradient id="bg${seed}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${c1}"/>
      <stop offset="50%" style="stop-color:${c2}"/>
      <stop offset="100%" style="stop-color:${c3}"/>
    </linearGradient>
    <filter id="shadow${seed}" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000" flood-opacity="0.3"/>
    </filter>
  </defs>
  <rect width="240" height="240" rx="16" fill="url(#bg${seed})"/>
  <circle cx="${deco1X}" cy="${deco1Y}" r="35" fill="rgba(255,255,255,0.08)"/>
  <circle cx="${deco2X}" cy="${deco2Y}" r="22" fill="rgba(255,255,255,0.06)"/>
  <rect x="170" y="160" width="50" height="50" rx="10" fill="rgba(255,255,255,0.05)" transform="rotate(15 195 185)"/>
  <rect x="14" y="14" width="72" height="24" rx="12" fill="rgba(255,255,255,0.2)"/>
  <text x="50" y="31" font-size="11" fill="white" text-anchor="middle" font-family="sans-serif" font-weight="bold">${category}</text>
  <rect x="154" y="14" width="72" height="24" rx="12" fill="rgba(255,255,255,0.95)"/>
  <text x="190" y="31" font-size="13" fill="#f56c6c" text-anchor="middle" font-family="sans-serif" font-weight="bold">${priceText}</text>
  <text x="120" y="128" font-size="72" text-anchor="middle" filter="url(#shadow${seed})" transform="rotate(${emojiRotate} 120 100)">${emoji}</text>
  <rect x="14" y="180" width="212" height="44" rx="12" fill="rgba(255,255,255,0.18)"/>
  <text x="120" y="208" font-size="15" fill="white" text-anchor="middle" font-family="sans-serif" font-weight="bold">${shortName}</text>
</svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

// 随机整数
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// 随机选择
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

// 随机日期（近一年内）
function randomDate(daysBack = 365) {
  const now = Date.now()
  const offset = randInt(0, daysBack) * 24 * 60 * 60 * 1000 + randInt(0, 86400000)
  return new Date(now - offset)
}

// 格式化日期
export function formatDate(date) {
  const d = new Date(date)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

// 预设商品池（名称、分类、基准价格、专属emoji、专属渐变色一一对应）
const PRODUCT_POOL = [
  // 手机数码
  { name: '智能手机 Pro Max', category: '手机数码', price: 5999, emoji: '📱', colors: ['#1a1a2e', '#16213e', '#0f3460'] },
  { name: '无线蓝牙耳机', category: '手机数码', price: 299, emoji: '🎧', colors: ['#f5f7fa', '#c3cfe2', '#a1c4fd'] },
  { name: '智能手表运动版', category: '手机数码', price: 1299, emoji: '⌚', colors: ['#232526', '#414345', '#232526'] },
  { name: '平板电脑 11寸', category: '手机数码', price: 3499, emoji: '📱', colors: ['#bdc3c7', '#2c3e50', '#bdc3c7'] },
  { name: '移动电源 20000mAh', category: '手机数码', price: 129, emoji: '🔋', colors: ['#00b09b', '#96c93d', '#00b09b'] },
  // 电脑办公
  { name: '笔记本电脑 15寸', category: '电脑办公', price: 6999, emoji: '💻', colors: ['#232526', '#414345', '#232526'] },
  { name: '机械键盘 RGB', category: '电脑办公', price: 399, emoji: '⌨️', colors: ['#834d9b', '#d04ed6', '#834d9b'] },
  { name: '4K 显示器', category: '电脑办公', price: 1899, emoji: '🖥️', colors: ['#1e3c72', '#2a5298', '#1e3c72'] },
  { name: 'USB-C 扩展坞', category: '电脑办公', price: 199, emoji: '🔌', colors: ['#606c88', '#3f4c6b', '#606c88'] },
  { name: '高清摄像头', category: '电脑办公', price: 249, emoji: '📷', colors: ['#0f0c29', '#302b63', '#24243e'] },
  // 家用电器
  { name: '扫地机器人', category: '家用电器', price: 2499, emoji: '🤖', colors: ['#f5f7fa', '#a1c4fd', '#c2e9fb'] },
  { name: '空气净化器', category: '家用电器', price: 1599, emoji: '💨', colors: ['#11998e', '#38ef7d', '#11998e'] },
  { name: '电饭煲 4L', category: '家用电器', price: 399, emoji: '🍚', colors: ['#fdfbfb', '#ebedee', '#fdfbfb'] },
  { name: '微波炉 23L', category: '家用电器', price: 599, emoji: '🔥', colors: ['#f46b45', '#eea849', '#f46b45'] },
  { name: '智能台灯', category: '家用电器', price: 199, emoji: '💡', colors: ['#fceabb', '#f8b500', '#fceabb'] },
  // 服饰鞋包
  { name: '纯棉T恤男款', category: '服饰鞋包', price: 99, emoji: '👕', colors: ['#ffffff', '#f0f0f0', '#e0e0e0'] },
  { name: '牛仔裤修身', category: '服饰鞋包', price: 299, emoji: '👖', colors: ['#4b6cb7', '#182848', '#4b6cb7'] },
  { name: '运动鞋跑步', category: '服饰鞋包', price: 499, emoji: '👟', colors: ['#232526', '#414345', '#232526'] },
  { name: '真皮钱包', category: '服饰鞋包', price: 199, emoji: '👛', colors: ['#bc4e9c', '#f80759', '#bc4e9c'] },
  { name: '羽绒服轻薄', category: '服饰鞋包', price: 699, emoji: '🧥', colors: ['#f46b45', '#eea849', '#f46b45'] },
  // 美妆个护
  { name: '保湿面霜', category: '美妆个护', price: 259, emoji: '🧴', colors: ['#ee9ca7', '#ffdde1', '#ee9ca7'] },
  { name: '防晒霜 SPF50', category: '美妆个护', price: 129, emoji: '☀️', colors: ['#fceabb', '#f8b500', '#fceabb'] },
  { name: '口红套装', category: '美妆个护', price: 199, emoji: '💄', colors: ['#cb2d3e', '#ef473a', '#cb2d3e'] },
  { name: '洗发水去屑', category: '美妆个护', price: 89, emoji: '🧴', colors: ['#11998e', '#38ef7d', '#11998e'] },
  { name: '电动牙刷', category: '美妆个护', price: 349, emoji: '🪥', colors: ['#a1c4fd', '#c2e9fb', '#a1c4fd'] },
  // 食品生鲜
  { name: '坚果大礼包', category: '食品生鲜', price: 129, emoji: '🥜', colors: ['#c79081', '#dfa579', '#c79081'] },
  { name: '进口牛奶整箱', category: '食品生鲜', price: 89, emoji: '🥛', colors: ['#e0eafc', '#cfdef3', '#e0eafc'] },
  { name: '速溶咖啡', category: '食品生鲜', price: 79, emoji: '☕', colors: ['#3c1053', '#ad5389', '#3c1053'] },
  { name: '有机茶叶', category: '食品生鲜', price: 199, emoji: '🍵', colors: ['#11998e', '#38ef7d', '#11998e'] },
  { name: '水果礼盒', category: '食品生鲜', price: 159, emoji: '🍎', colors: ['#f46b45', '#eea849', '#f46b45'] },
  // 运动户外
  { name: '跑步机家用', category: '运动户外', price: 2999, emoji: '🏃', colors: ['#232526', '#cb2d3e', '#232526'] },
  { name: '瑜伽垫加厚', category: '运动户外', price: 89, emoji: '🧘', colors: ['#834d9b', '#d04ed6', '#834d9b'] },
  { name: '登山背包 40L', category: '运动户外', price: 399, emoji: '🎒', colors: ['#134e5e', '#71b280', '#134e5e'] },
  // 家居家装
  { name: '收纳箱大号', category: '家居家装', price: 79, emoji: '📦', colors: ['#4b6cb7', '#182848', '#4b6cb7'] },
  { name: '床上四件套', category: '家居家装', price: 299, emoji: '🛏️', colors: ['#ee9ca7', '#ffdde1', '#ee9ca7'] },
  { name: '懒人沙发', category: '家居家装', price: 599, emoji: '🛋️', colors: ['#bc4e9c', '#f80759', '#bc4e9c'] },
  { name: '挂烫机手持', category: '家居家装', price: 249, emoji: '🧺', colors: ['#11998e', '#38ef7d', '#11998e'] }
]

// 用户昵称池
const USER_NICKNAMES = ['小明同学', '阳光灿烂', '追风少年', '月光宝盒', '星辰大海', '佛系青年', '代码搬运工', '奶茶续命', '早睡早起', '运动达人', '吃货本货', '旅行爱好者', '数码发烧友', '颜值担当', '社恐患者']

// 省份城市
const CITIES = ['北京市朝阳区建国路88号', '上海市浦东新区世纪大道100号', '广州市天河区珠江新城', '深圳市南山区科技园', '杭州市西湖区文三路', '成都市武侯区天府大道', '武汉市洪山区珞喻路', '西安市雁塔区高新路', '南京市鼓楼区中山路', '重庆市渝北区龙溪街道']

/**
 * 生成商品数据（从预设商品池取，名称/分类/价格一一对应，真实合理）
 * @param {number} count 数量
 */
export function generateProducts(count = 30) {
  const products = []
  // 从商品池循环取，确保30条覆盖全部分类
  for (let i = 0; i < count; i++) {
    const poolItem = PRODUCT_POOL[i % PRODUCT_POOL.length]
    // 价格在基准价 ±10% 浮动，保留两位小数
    const priceVariation = 1 + (Math.random() * 0.2 - 0.1)
    const price = +(poolItem.price * priceVariation).toFixed(2)
    // 库存根据价格区间合理设置（高价商品库存少，低价商品库存多）
    const baseStock = poolItem.price > 2000 ? randInt(5, 80) : poolItem.price > 500 ? randInt(20, 200) : randInt(50, 500)
    products.push({
      id: 'P' + String(10000 + i),
      name: poolItem.name,
      category: poolItem.category,
      price,
      stock: baseStock,
      status: Math.random() > 0.2 ? PRODUCT_STATUS.ON : PRODUCT_STATUS.OFF,
      image: makeImage(poolItem.category, poolItem.name, price, poolItem.emoji, poolItem.colors, i),
      description: `${poolItem.name}，品质保证，售后无忧，正品保障。`,
      modelIndex: i % 8, // 绑定 3D 模型索引，8 个模型循环分配
      imageVersion: 5, // 图片版本号，用于检测旧数据并自动刷新
      createdAt: formatDate(randomDate(180))
    })
  }
  return products
}

/**
 * 生成订单数据
 * @param {number} count 数量
 * @param {Array} products 商品列表
 */
export function generateOrders(count = 55, products) {
  const orders = []
  const statusKeys = Object.keys(ORDER_STATUS)
  for (let i = 0; i < count; i++) {
    const itemCount = randInt(1, 3)
    const items = []
    let total = 0
    for (let j = 0; j < itemCount; j++) {
      const p = pick(products)
      const qty = randInt(1, 3)
      const subtotal = +(p.price * qty).toFixed(2)
      total += subtotal
      items.push({
        productId: p.id,
        name: p.name,
        category: p.category,
        price: p.price,
        quantity: qty,
        subtotal
      })
    }
    const status = ORDER_STATUS[pick(statusKeys)]
    const createdAt = randomDate(120)
    orders.push({
      id: 'ORD' + String(20240000 + i),
      userNickname: pick(USER_NICKNAMES),
      phone: '1' + randInt(3, 9) + String(randInt(10000000, 99999999)),
      receiver: pick(USER_NICKNAMES),
      address: pick(CITIES),
      items,
      totalAmount: +total.toFixed(2),
      payAmount: +(total * (Math.random() > 0.7 ? 0.9 : 1)).toFixed(2),
      status,
      createdAt: formatDate(createdAt),
      logistics: status === ORDER_STATUS.SHIPPED || status === ORDER_STATUS.COMPLETED
        ? { company: pick(['顺丰速运', '京东物流', '中通快递', '圆通速递']), trackingNo: 'SF' + randInt(1000000000, 9999999999) }
        : null
    })
  }
  // 按下单时间倒序
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  return orders
}

/**
 * 初始化 Mock 数据（仅首次运行时生成，之后从 localStorage 读取）
 */
export function initMockData() {
  try {
    let products = getStorage('products', null)
    // 健壮性校验：必须是数组、数量为30、包含必要字段，否则重新生成
    const isValid = Array.isArray(products) && products.length === 30 &&
      products[0] && products[0].modelIndex !== undefined && products[0].imageVersion === 5
    if (!isValid) {
      products = generateProducts(30)
      setStorage('products', products)
    }

    let orders = getStorage('orders', null)
    if (!Array.isArray(orders) || !orders.length) {
      orders = generateOrders(55, products)
      setStorage('orders', orders)
    }

    let logs = getStorage('logs', null)
    if (!Array.isArray(logs)) {
      logs = []
      setStorage('logs', logs)
    }

    return { products, orders, logs }
  } catch (e) {
    // 任何异常都强制重置数据，避免页面卡死
    console.warn('[mockData] 初始化异常，已重置:', e)
    const products = generateProducts(30)
    const orders = generateOrders(55, products)
    setStorage('products', products)
    setStorage('orders', orders)
    setStorage('logs', [])
    return { products, orders, logs: [] }
  }
}
