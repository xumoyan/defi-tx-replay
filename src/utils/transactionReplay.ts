import { TransactionInfo, ChainType } from '../types';
import { getPublicClient } from '@wagmi/core';
import { config } from '../config/wagmi';
import { sendTransaction } from '@wagmi/core';

declare global {
  interface Window {
    ethereum?: any;
    tronWeb?: any;
  }
}

/**
 * 从以太坊交易 hash 获取交易详情
 */
export async function getEthereumTransaction(txHash: string): Promise<TransactionInfo> {
  try {
    const publicClient = getPublicClient(config);
    if (!publicClient) {
      throw new Error('未找到可用的以太坊客户端');
    }

    const tx = await publicClient.getTransaction({ hash: txHash as `0x${string}` });

    if (!tx) {
      throw new Error('未找到该交易');
    }

    return {
      hash: tx.hash,
      from: tx.from,
      to: tx.to || undefined,
      value: tx.value.toString(),
      data: tx.input,
      gasLimit: tx.gas?.toString(),
      gasPrice: tx.gasPrice?.toString(),
      chainId: Number(tx.chainId)
    };
  } catch (error: any) {
    console.error('获取以太坊交易失败:', error);
    throw new Error(error.message || '获取以太坊交易失败');
  }
}

/**
 * 从波场交易 hash 获取交易详情
 */
export async function getTronTransaction(txHash: string): Promise<TransactionInfo> {
  try {
    if (!window.tronWeb) {
      throw new Error('未检测到 TronLink 钱包');
    }

    const tronWeb = window.tronWeb;
    const tx = await tronWeb.trx.getTransaction(txHash);

    if (!tx) {
      throw new Error('未找到该交易');
    }

    // 解析交易数据
    const contract = tx.raw_data?.contract?.[0];
    const value = contract?.parameter?.value;

    return {
      hash: tx.txID,
      from: value?.owner_address ? tronWeb.address.fromHex(value.owner_address) : undefined,
      to: value?.contract_address ? tronWeb.address.fromHex(value.contract_address) :
        value?.to_address ? tronWeb.address.fromHex(value.to_address) : undefined,
      value: value?.amount?.toString() || value?.call_value?.toString() || '0',
      data: value?.data || '',
      parameter: value,
      functionSelector: contract?.parameter?.value?.data?.substring(0, 8)
    };
  } catch (error: any) {
    console.error('获取波场交易失败:', error);
    throw new Error(error.message || '获取波场交易失败');
  }
}

/**
 * 根据链类型获取交易详情
 */
export async function getTransaction(
  chainType: ChainType,
  txHash: string
): Promise<TransactionInfo> {
  switch (chainType) {
    case 'ethereum':
    case 'bsc':
      return await getEthereumTransaction(txHash);
    case 'tron':
      return await getTronTransaction(txHash);
    default:
      throw new Error(`不支持的链类型: ${chainType}`);
  }
}

/**
 * 重放以太坊交易
 */
export async function replayEthereumTransaction(txInfo: TransactionInfo): Promise<string> {
  try {
    // 构建交易参数
    const txParams = {
      to: txInfo.to as `0x${string}`,
      value: BigInt(txInfo.value || '0'),
      data: (txInfo.data || '0x') as `0x${string}`,
      gas: txInfo.gasLimit ? BigInt(txInfo.gasLimit) : undefined,
    };

    // 使用 wagmi 的 sendTransaction
    const txHash = await sendTransaction(config, txParams);

    console.log('交易已发送:', txHash);

    return txHash;
  } catch (error: any) {
    console.error('重放以太坊交易失败:', error);
    throw new Error(error.message || '重放以太坊交易失败');
  }
}

/**
 * 重放波场交易
 */
export async function replayTronTransaction(txInfo: TransactionInfo): Promise<string> {
  try {
    if (!window.tronWeb) {
      throw new Error('未检测到 TronLink 钱包');
    }

    const tronWeb = window.tronWeb;

    if (!tronWeb.ready) {
      throw new Error('TronLink 未就绪');
    }

    // 如果有合约调用数据
    if (txInfo.to && txInfo.data) {
      // 构建交易
      const parameter = [
        { type: 'address', value: tronWeb.defaultAddress.base58 },
        { type: 'uint256', value: txInfo.value || '0' }
      ];

      const options = {
        feeLimit: 100000000, // 100 TRX
        callValue: txInfo.value || 0
      };

      // 触发智能合约
      const transaction = await tronWeb.transactionBuilder.triggerSmartContract(
        txInfo.to,
        txInfo.functionSelector || txInfo.data,
        options,
        parameter,
        tronWeb.defaultAddress.base58
      );

      if (!transaction.result || !transaction.result.result) {
        throw new Error('构建交易失败');
      }

      // 签名并广播交易
      const signedTx = await tronWeb.trx.sign(transaction.transaction);
      const result = await tronWeb.trx.sendRawTransaction(signedTx);

      if (!result.result) {
        throw new Error(result.message || '发送交易失败');
      }

      console.log('交易已发送:', result.txid);
      return result.txid;
    } else if (txInfo.to) {
      // 普通转账
      const tx = await tronWeb.transactionBuilder.sendTrx(
        txInfo.to,
        Number(txInfo.value) || 0,
        tronWeb.defaultAddress.base58
      );

      const signedTx = await tronWeb.trx.sign(tx);
      const result = await tronWeb.trx.sendRawTransaction(signedTx);

      if (!result.result) {
        throw new Error('发送交易失败');
      }

      return result.txid;
    } else {
      throw new Error('无效的交易参数');
    }
  } catch (error: any) {
    console.error('重放波场交易失败:', error);
    throw new Error(error.message || '重放波场交易失败');
  }
}

/**
 * 根据链类型重放交易
 */
export async function replayTransaction(
  chainType: ChainType,
  txInfo: TransactionInfo
): Promise<string> {
  switch (chainType) {
    case 'ethereum':
    case 'bsc':
      return await replayEthereumTransaction(txInfo);
    case 'tron':
      return await replayTronTransaction(txInfo);
    default:
      throw new Error(`不支持的链类型: ${chainType}`);
  }
}

