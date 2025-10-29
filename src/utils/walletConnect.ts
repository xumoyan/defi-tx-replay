import { ChainType } from '../types';

declare global {
  interface Window {
    ethereum?: any;
    web3?: any;
    tronWeb?: any;
    tronLink?: any;
  }
}

// 钱包类型枚举
export enum WalletType {
  RABBY = 'rabby',
  METAMASK = 'metamask',
  OTHER = 'other'
}

// 检测钱包类型
export function detectWalletType(): WalletType {
  const provider = getPreferredEthereumProvider();
  if (!provider) {
    return WalletType.OTHER;
  }

  if (provider.isRabby) {
    return WalletType.RABBY;
  }

  if (provider.isMetaMask) {
    return WalletType.METAMASK;
  }

  return WalletType.OTHER;
}

/**
 * 获取首选以太坊 Provider（优先 Rabby，其次 MetaMask，其次第一个可用）
 */
export function getPreferredEthereumProvider(): any | null {
  const ethereum = (window as any).ethereum;
  if (!ethereum) return null;

  const providers: any[] = Array.isArray(ethereum.providers)
    ? ethereum.providers
    : [ethereum];

  const rabby = providers.find(p => p && p.isRabby);
  if (rabby) return rabby;

  const metamask = providers.find(p => p && p.isMetaMask);
  if (metamask) return metamask;

  return providers[0] || null;
}

// 钱包状态变化回调函数类型
export type WalletStateCallback = (connected: boolean, address?: string) => void;

/**
 * 连接以太坊钱包 (优先使用 Rabby，其次 MetaMask)
 */
export async function connectEthereumWallet(): Promise<string> {
  try {
    // 等待钱包加载
    if (!window.ethereum) {
      // 等待一段时间让钱包加载
      await new Promise(resolve => setTimeout(resolve, 1000));

      if (!window.ethereum) {
        throw new Error('未检测到以太坊钱包，请安装 Rabby 或 MetaMask');
      }
    }

    // 选择首选 provider
    const provider = getPreferredEthereumProvider();
    if (!provider) {
      throw new Error('未找到可用的以太坊 Provider');
    }

    // 检测钱包类型并优先使用 Rabby
    const walletType = detectWalletType();

    if (walletType === WalletType.RABBY) {
      console.log('检测到 Rabby 钱包，优先使用');
    } else if (walletType === WalletType.METAMASK) {
      console.log('检测到 MetaMask 钱包');
    } else {
      console.log('检测到其他兼容钱包');
    }

    // 请求连接钱包
    console.log('请求连接钱包...');
    const accounts = await provider.request({
      method: 'eth_requestAccounts'
    });

    if (!accounts || accounts.length === 0) {
      throw new Error('用户拒绝了连接请求或未获取到账户信息');
    }

    console.log('钱包连接成功:', accounts[0]);
    return accounts[0];
  } catch (error: any) {
    console.error('连接以太坊钱包失败:', error);

    // 根据错误类型提供更详细的错误信息
    if (error.code === 4001) {
      throw new Error('用户拒绝了连接请求');
    } else if (error.code === -32002) {
      throw new Error('连接请求已存在，请检查钱包弹窗');
    } else if (error.message?.includes('User denied')) {
      throw new Error('用户拒绝了连接请求');
    } else if (error.message?.includes('No ethereum provider')) {
      throw new Error('未检测到以太坊钱包，请安装 Rabby 或 MetaMask');
    } else {
      throw new Error(error.message || '连接以太坊钱包失败');
    }
  }
}

/**
 * 连接波场钱包 (TronLink)
 */
export async function connectTronWallet(): Promise<string> {
  try {
    // 检查 TronLink 是否已安装
    if (!window.tronWeb && !window.tronLink) {
      throw new Error('未检测到 TronLink 钱包，请安装 TronLink');
    }

    // 等待 TronLink 初始化
    let tronWeb = window.tronWeb;

    if (!tronWeb) {
      // 如果 tronWeb 未准备好，尝试请求连接
      if (window.tronLink) {
        const res = await window.tronLink.request({
          method: 'tron_requestAccounts'
        });

        if (res.code === 200) {
          tronWeb = window.tronWeb;
        }
      }
    }

    if (!tronWeb || !tronWeb.ready) {
      throw new Error('TronLink 未就绪，请解锁钱包并刷新页面');
    }

    const address = tronWeb.defaultAddress?.base58;

    if (!address) {
      throw new Error('未获取到波场账户地址');
    }

    return address;
  } catch (error: any) {
    console.error('连接波场钱包失败:', error);
    throw new Error(error.message || '连接波场钱包失败');
  }
}

/**
 * 根据链类型连接对应的钱包
 */
export async function connectWallet(chainType: ChainType): Promise<string> {
  switch (chainType) {
    case 'ethereum':
      return await connectEthereumWallet();
    case 'tron':
      return await connectTronWallet();
    default:
      throw new Error(`不支持的链类型: ${chainType}`);
  }
}

/**
 * 检查钱包是否已连接
 */
export function isWalletConnected(chainType: ChainType): boolean {
  switch (chainType) {
    case 'ethereum':
      const provider = getPreferredEthereumProvider();
      return !!(provider && provider.isConnected && provider.isConnected());
    case 'tron':
      return !!(window.tronWeb?.ready || window.tronLink);
    default:
      return false;
  }
}

/**
 * 获取当前连接的钱包地址
 */
export async function getCurrentWalletAddress(chainType: ChainType): Promise<string | null> {
  try {
    switch (chainType) {
      case 'ethereum':
        const provider = getPreferredEthereumProvider();
        if (!provider) return null;

        // 检查钱包是否已连接
        if (!provider.isConnected || !provider.isConnected()) {
          return null;
        }

        const accounts = await provider.request({ method: 'eth_accounts' });
        return accounts && accounts.length > 0 ? accounts[0] : null;

      case 'tron':
        if (window.tronWeb?.ready) {
          return window.tronWeb.defaultAddress?.base58 || null;
        }
        return null;

      default:
        return null;
    }
  } catch (error) {
    console.error('获取钱包地址失败:', error);
    return null;
  }
}

/**
 * 设置以太坊钱包状态监听器
 */
export function setupEthereumListeners(callback: WalletStateCallback) {
  const provider = getPreferredEthereumProvider();
  if (!provider) return;

  // 监听账户变化
  provider.on('accountsChanged', (accounts: string[]) => {
    console.log('账户变化:', accounts);
    if (accounts && accounts.length > 0) {
      callback(true, accounts[0]);
    } else {
      callback(false);
    }
  });

  // 监听链变化
  provider.on('chainChanged', (chainId: string) => {
    console.log('链变化:', chainId);
    // 链变化时重新检查连接状态
    getCurrentWalletAddress('ethereum').then(address => {
      callback(!!address, address || undefined);
    });
  });

  // 监听连接状态变化
  provider.on('connect', (connectInfo: any) => {
    console.log('钱包连接:', connectInfo);
    callback(true);
  });

  provider.on('disconnect', (error: any) => {
    console.log('钱包断开连接:', error);
    callback(false);
  });
}

/**
 * 设置波场钱包状态监听器
 */
export function setupTronListeners(callback: WalletStateCallback) {
  if (!window.tronWeb) return;

  // 监听 TronLink 状态变化
  const checkTronStatus = () => {
    if (window.tronWeb?.ready) {
      const address = window.tronWeb.defaultAddress?.base58;
      callback(!!address, address || undefined);
    } else {
      callback(false);
    }
  };

  // 定期检查 TronLink 状态
  const interval = setInterval(checkTronStatus, 1000);

  // 清理函数
  return () => clearInterval(interval);
}

/**
 * 设置钱包状态监听器
 */
export function setupWalletListeners(chainType: ChainType, callback: WalletStateCallback) {
  switch (chainType) {
    case 'ethereum':
      return setupEthereumListeners(callback);
    case 'tron':
      return setupTronListeners(callback);
    default:
      return null;
  }
}

/**
 * 获取当前钱包信息
 */
export function getCurrentWalletInfo(): { type: WalletType; name: string } {
  const walletType = detectWalletType();

  switch (walletType) {
    case WalletType.RABBY:
      return { type: WalletType.RABBY, name: 'Rabby' };
    case WalletType.METAMASK:
      return { type: WalletType.METAMASK, name: 'MetaMask' };
    default:
      return { type: WalletType.OTHER, name: '其他钱包' };
  }
}

