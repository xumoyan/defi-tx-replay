# 钱包连接持久化修复

## 问题描述

在使用 wagmi 集成后，执行操作时仍然会重新唤起连接钱包，即使钱包已经连接过了。

## 问题原因

1. **缺少持久化存储配置**：wagmi 配置中没有设置 `storage` 选项，导致钱包连接状态在页面刷新后丢失
2. **混合使用连接方式**：交易重放逻辑中仍然使用原生的 `ethers.BrowserProvider` 和 `window.ethereum`，绕过了 wagmi 的连接状态管理
3. **连接状态检查不完整**：在发起交易前没有正确检查 wagmi 的连接状态

## 修复方案

### 1. 添加持久化存储配置

在 `src/config/wagmi.ts` 中添加了持久化存储：

```typescript
import { createStorage, noopStorage } from 'wagmi';

// 创建持久化存储
const storage = createStorage({
  storage: typeof window !== 'undefined' ? window.localStorage : noopStorage,
});

export const config = getDefaultConfig({
  // ... 其他配置
  storage, // 添加持久化存储
});
```

### 2. 更新交易重放逻辑

在 `src/utils/transactionReplay.ts` 中使用 wagmi 的客户端：

```typescript
import { getPublicClient, getWalletClient } from '@wagmi/core';
import { config } from '../config/wagmi';

// 获取交易信息使用 publicClient
export async function getEthereumTransaction(txHash: string): Promise<TransactionInfo> {
  const publicClient = getPublicClient(config);
  const tx = await publicClient.getTransaction({ hash: txHash as `0x${string}` });
  // ...
}

// 重放交易使用 walletClient
export async function replayEthereumTransaction(txInfo: TransactionInfo): Promise<string> {
  const walletClient = getWalletClient(config);
  const txHash = await walletClient.sendTransaction(txParams);
  // ...
}
```

### 3. 增强连接状态检查

在 `src/App.tsx` 中增强了连接状态检查：

```typescript
const handleReplayTransaction = async (txHash: string) => {
  if (!selectedChain) {
    showMessage("error", "请先选择区块链")
    return
  }

  if (!isConnected || !address) {
    showMessage("error", "请先连接钱包")
    return
  }
  // ...
}
```

## 修复效果

1. **钱包连接状态持久化**：页面刷新后钱包连接状态会被保持
2. **统一的连接管理**：所有钱包操作都通过 wagmi 进行，避免重复连接
3. **更好的错误处理**：提供更清晰的错误信息，避免用户困惑

## 测试方法

1. 连接钱包
2. 刷新页面，检查钱包是否仍然保持连接状态
3. 执行交易操作，确认不会重新唤起连接钱包
4. 检查浏览器控制台，确认没有重复的连接请求

## 注意事项

- 确保已安装最新的 wagmi 和 viem 版本
- 如果仍有问题，可以尝试清除浏览器缓存和 localStorage
- 建议在测试时使用浏览器的开发者工具监控网络请求

