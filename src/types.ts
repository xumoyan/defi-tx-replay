// 链类型
export type ChainType = 'ethereum' | 'tron' | 'bsc';

// 交易信息
export interface TransactionInfo {
  hash: string;
  from?: string;
  to?: string;
  value?: string;
  data?: string;
  gasLimit?: string;
  gasPrice?: string;
  chainId?: number;
  parameter?: any; // Tron 特有
  functionSelector?: string; // Tron 特有
}

// 协议方法
export interface ProtocolMethod {
  id: string;
  name: string;
  description: string;
  txHash: string; // 示例交易 hash
}

// 协议信息
export interface ProtocolInfo {
  id: string;
  name: string;
  chain: ChainType;
  logo?: string;
  description: string;
  contractAddress: string;
  methods: ProtocolMethod[];
}

// 钱包连接状态
export interface WalletState {
  connected: boolean;
  address: string;
  chainType: ChainType | null;
}

// 链配置
export interface ChainConfig {
  id: ChainType;
  name: string;
  icon: string;
  rpcUrl?: string;
  protocols: ProtocolInfo[];
}
