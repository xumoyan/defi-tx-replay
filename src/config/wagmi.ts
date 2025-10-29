import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { mainnet, polygon, arbitrum, optimism, bsc } from 'wagmi/chains';
import { createStorage, noopStorage } from 'wagmi';

// 创建持久化存储
const storage = createStorage({
  storage: typeof window !== 'undefined' ? window.localStorage : noopStorage,
});

export const config = getDefaultConfig({
  appName: 'DeFi Transaction Tester',
  projectId: 'YOUR_PROJECT_ID',
  chains: [mainnet, polygon, arbitrum, optimism, bsc],
  ssr: false,
  storage,
});

// 自定义钱包配置，优先显示 Rabby
export const customWallets = [
  {
    id: 'rabby',
    name: 'Rabby Wallet',
    iconUrl: 'https://rabby.io/assets/images/logo.png',
    iconBackground: '#8697FF',
    downloadUrls: {
      chrome: 'https://chrome.google.com/webstore/detail/rabby-wallet/acmacodkjbdgmoleebolmdjonilkdbch',
      firefox: 'https://addons.mozilla.org/en-US/firefox/addon/rabby-wallet/',
    },
  },
];
