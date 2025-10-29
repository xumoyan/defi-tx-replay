# DeFi 交易测试工具

一个用于测试多链 DeFi 协议钱包弹框展示的工具。支持通过交易 hash 重放交易，测试钱包交互体验。

## 功能特性

- ✅ 支持多条区块链
  - 以太坊 (Ethereum) - 使用 MetaMask 等钱包
  - 波场 (Tron) - 使用 TronLink 钱包

- ✅ 支持多个 DeFi 协议
  - Compound V3
  - 可轻松扩展其他协议

- ✅ 协议方法测试
  - Supply (存款)
  - Withdraw (取款)
  - Borrow (借款)
  - Repay (还款)

- ✅ 自定义交易重放
  - 输入任意交易 hash
  - 自动获取原始交易数据
  - 重新发起交易测试钱包弹框

## 安装依赖

```bash
npm install
```

## 运行项目

```bash
npm run dev
```

## 使用说明

### 1. 安装钱包

- **以太坊**: 安装 [MetaMask](https://metamask.io/) 浏览器插件
- **波场**: 安装 [TronLink](https://www.tronlink.org/) 浏览器插件

### 2. 选择区块链

在页面上选择要测试的区块链（以太坊或波场）

### 3. 连接钱包

点击"连接钱包"按钮，授权连接对应的钱包

### 4. 选择协议

选择要测试的 DeFi 协议（如 Compound V3）

### 5. 测试方法

有两种方式测试交易：

#### 方式 A: 使用预设方法
- 在协议方法列表中选择一个方法（如 Supply、Withdraw 等）
- 点击"测试交易"按钮
- 工具会使用预设的示例交易 hash 来重放交易

#### 方式 B: 自定义交易 Hash
- 在"自定义交易 Hash"输入框中输入一个已完成的交易 hash
- 点击"重放交易"按钮
- 工具会获取该交易的原始数据并重新发起

### 6. 观察钱包弹框

交易发起后，钱包会弹出确认框，您可以：
- 检查交易参数是否正确显示
- 检查 Gas 费用估算
- 检查合约交互信息
- 测试整体用户体验

## 配置协议和方法

编辑 `src/data/chains.ts` 文件来添加更多协议和方法：

```typescript
{
  id: 'protocol-id',
  name: '协议名称',
  chain: 'ethereum', // 或 'tron'
  description: '协议描述',
  contractAddress: '0x...', // 合约地址
  methods: [
    {
      id: 'method-id',
      name: '方法名称',
      description: '方法描述',
      txHash: '0x...' // 示例交易 hash
    }
  ]
}
```

## 技术栈

- React 18
- TypeScript
- Vite
- Ethers.js (以太坊)
- TronWeb (波场)

## 注意事项

⚠️ **重要提示**:
- 本工具仅用于测试目的
- 建议在测试网络上使用
- 如在主网使用，请使用小额资金
- 重放的交易会实际发送到区块链
- 确保钱包中有足够的 Gas 费

## 开发指南

### 添加新链

1. 在 `src/types.ts` 中添加链类型
2. 在 `src/utils/walletConnect.ts` 中实现钱包连接逻辑
3. 在 `src/utils/transactionReplay.ts` 中实现交易获取和重放逻辑
4. 在 `src/data/chains.ts` 中添加链配置

### 添加新协议

在 `src/data/chains.ts` 中对应链的 `protocols` 数组中添加新协议配置即可。

## 许可证

MIT

