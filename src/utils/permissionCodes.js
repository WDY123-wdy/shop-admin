// 权限码表：企业级中后台通过权限码控制菜单和按钮，而非硬编码角色判断
// 每个权限码对应一个操作权限，登录后根据角色返回拥有的权限码列表
export const PERMISSION_CODES = {
  // 商品管理
  PRODUCT_VIEW: 'product:view',
  PRODUCT_ADD: 'product:add',
  PRODUCT_EDIT: 'product:edit',
  PRODUCT_DELETE: 'product:delete',
  PRODUCT_BATCH: 'product:batch',
  // 订单管理
  ORDER_VIEW: 'order:view',
  ORDER_EDIT: 'order:edit',
  ORDER_DELETE: 'order:delete',
  ORDER_BATCH: 'order:batch',
  ORDER_EXPORT: 'order:export',
  // 操作日志
  LOG_VIEW: 'log:view'
}

// 角色与权限码映射：模拟后端返回的权限数据
// 真实项目中，登录后由后端返回该用户的权限码列表，前端不写死
export const ROLE_PERMISSIONS = {
  admin: [
    PERMISSION_CODES.PRODUCT_VIEW,
    PERMISSION_CODES.PRODUCT_ADD,
    PERMISSION_CODES.PRODUCT_EDIT,
    PERMISSION_CODES.PRODUCT_DELETE,
    PERMISSION_CODES.PRODUCT_BATCH,
    PERMISSION_CODES.ORDER_VIEW,
    PERMISSION_CODES.ORDER_EDIT,
    PERMISSION_CODES.ORDER_DELETE,
    PERMISSION_CODES.ORDER_BATCH,
    PERMISSION_CODES.ORDER_EXPORT,
    PERMISSION_CODES.LOG_VIEW
  ],
  operator: [
    PERMISSION_CODES.PRODUCT_VIEW,
    PERMISSION_CODES.ORDER_VIEW
  ]
}
