# DeFi 交易测试工具 - 钱包优先使用功能

## 功能概述

本项目已更新为优先使用 **Rabby 钱包**，而不是传统的 MetaMask。当用户同时安装了多个钱包时，系统会优先选择 Rabby 钱包进行连接。

## 钱包检测优先级

1. **Rabby 钱包** - 最高优先级 ✨
2. **MetaMask** - 次优先级
3. **其他兼容钱包** - 兼容模式

## 主要更新

### 1. 钱包检测逻辑 (`src/utils/walletConnect.ts`)

```typescript
// 新增钱包类型枚举
export enum WalletType {
  RABBY = 'rabby',
  METAMASK = 'metamask',
  OTHER = 'other'
}

// 优先检测 Rabby 钱包
export function detectWalletType(): WalletType {
  if (!window.ethereum) {
    return WalletType.OTHER;
  }
  
  // 优先检测 Rabby 钱包
  if (window.ethereum.isRabby) {
    return WalletType.RABBY;
  }
  
  // 检测 MetaMask
  if (window.ethereum.isMetaMask) {
    return WalletType.METAMASK;
  }
  
  return WalletType.OTHER;
}
```

### 2. 连接逻辑更新

- 连接时会优先使用 Rabby 钱包
- 错误消息优先提示安装 Rabby
- 控制台会显示当前使用的钱包类型

### 3. UI 更新

- 在页面顶部显示当前检测到的钱包类型
- 当检测到 Rabby 钱包时，会显示"✨ 优先使用"标识
- 实时更新钱包状态信息

## 使用方法

### 1. 安装 Rabby 钱包

推荐从以下渠道安装 Rabby 钱包：
- [Chrome 扩展商店](https://chrome.google.com/webstore/detail/rabby-wallet/acmacodkjbdgmoleebolmdjonilkdbch)
- [Firefox 扩展商店](https://addons.mozilla.org/en-US/firefox/addon/rabby-wallet/)
- [官方网站](https://rabby.io/)

### 2. 测试钱包检测

1. 打开项目根目录下的 `wallet-test.html` 文件
2. 查看钱包检测结果
3. 测试连接功能

### 3. 使用主应用

1. 运行 `npm run dev` 启动开发服务器
2. 在浏览器中打开应用
3. 查看页面顶部显示的钱包信息
4. 选择区块链并连接钱包

## 技术实现

### 检测原理

Rabby 钱包在 `window.ethereum` 对象上提供了 `isRabby` 属性，用于标识自己：

```javascript
if (window.ethereum && window.ethereum.isRabby) {
  // 检测到 Rabby 钱包
  console.log('优先使用 Rabby 钱包');
}
```

### 兼容性

- Rabby 钱包完全兼容 MetaMask 的 API
- 支持所有标准的以太坊 RPC 方法
- 无需修改现有的交易逻辑

## 优势

### Rabby 钱包的优势

1. **更好的安全性** - 交易前会解析交易内容
2. **多链支持** - 原生支持多条区块链
3. **用户体验** - 更直观的界面设计
4. **开源透明** - 由 DeBank 团队开发，代码开源

### 项目优势

1. **自动检测** - 无需手动选择钱包
2. **优先级明确** - 明确的使用顺序
3. **向后兼容** - 仍支持其他钱包
4. **用户友好** - 清晰的提示信息

## 故障排除

### 常见问题

1. **检测不到 Rabby 钱包**
   - 确保已安装 Rabby 扩展
   - 刷新页面重新检测
   - 检查浏览器扩展是否启用

2. **连接失败**
   - 确保钱包已解锁
   - 检查网络连接
   - 查看浏览器控制台错误信息

3. **仍然使用 MetaMask**
   - 检查是否同时安装了多个钱包
   - 确认 Rabby 钱包已正确安装
   - 尝试禁用 MetaMask 扩展

## 开发说明

如需修改钱包优先级或添加新的钱包支持，请修改 `src/utils/walletConnect.ts` 文件中的 `detectWalletType` 函数。

## 更新日志

- **v1.1.0** - 添加 Rabby 钱包优先支持
- **v1.0.0** - 初始版本，支持 MetaMask 和 TronLink
