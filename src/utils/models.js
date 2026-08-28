// 8 个免费 3D 模型配置
// 模型来源：Three.js 官方仓库示例模型，通过 jsDelivr CDN 加载
// 全部使用根目录 .glb 格式（最稳定），DamagedHelmet 保留子目录 .gltf 格式
// 分配逻辑：按商品索引 % 8 循环分配，保证每页 8 条模型各不相同，翻页后样板循环

const CDN_BASE = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r169/examples/models/gltf'

export const MODEL_LIST = [
  {
    name: '损坏头盔',
    url: `${CDN_BASE}/DamagedHelmet/glTF/DamagedHelmet.gltf`
  },
  {
    name: '士兵',
    url: `${CDN_BASE}/Soldier.glb`
  },
  {
    name: '人物头像',
    url: `${CDN_BASE}/LeePerrySmith/LeePerrySmith.glb`
  },
  {
    name: '机器人',
    url: `${CDN_BASE}/RobotExpressive/RobotExpressive.glb`
  },
  {
    name: '骏马',
    url: `${CDN_BASE}/Horse.glb`
  },
  {
    name: '火烈鸟',
    url: `${CDN_BASE}/Flamingo.glb`
  },
  {
    name: '鹦鹉',
    url: `${CDN_BASE}/Parrot.glb`
  },
  {
    name: '角色模型',
    url: `${CDN_BASE}/Xbot.glb`
  }
]

/**
 * 根据商品索引获取对应模型（循环分配）
 * @param {number} index 商品在列表中的索引
 */
export function getModelByIndex(index) {
  return MODEL_LIST[index % MODEL_LIST.length]
}
