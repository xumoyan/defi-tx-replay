import { useState } from "react"
import { ConnectButton } from "@rainbow-me/rainbowkit"
import { useAccount } from "wagmi"
import {
  ChainConfig,
  ProtocolInfo,
  ProtocolMethod,
  TransactionInfo,
} from "./types"
import { chainConfigs } from "./data/chains"
import { getTransaction, replayTransaction } from "./utils/transactionReplay"
import "./App.css"

function App() {
  const { address, isConnected, connector } = useAccount()

  const [selectedChain, setSelectedChain] = useState<ChainConfig | null>(null)
  const [selectedProtocol, setSelectedProtocol] = useState<ProtocolInfo | null>(
    null
  )
  const [expandedProtocols, setExpandedProtocols] = useState<Set<string>>(
    new Set()
  )
  const [customTxHash, setCustomTxHash] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info"
    text: string
  } | null>(null)

  // 获取当前钱包信息
  const getWalletInfo = () => {
    if (!isConnected || !connector) {
      return { name: "未连接钱包", isRabby: false }
    }

    const connectorName = connector.name.toLowerCase()
    const isRabby = connectorName.includes("rabby")

    return {
      name: connector.name,
      isRabby,
    }
  }

  // 通过协议方法发起交易
  const handleMethodTransaction = async (method: ProtocolMethod) => {
    if (!isConnected) {
      showMessage("error", "请先连接钱包")
      return
    }

    if (!method.txHash) {
      showMessage("error", "该方法没有配置示例交易 hash")
      return
    }

    await handleReplayTransaction(method.txHash)
  }

  // 通过自定义 hash 发起交易
  const handleCustomTransaction = async () => {
    if (!isConnected) {
      showMessage("error", "请先连接钱包")
      return
    }

    if (!customTxHash.trim()) {
      showMessage("error", "请输入交易 hash")
      return
    }

    await handleReplayTransaction(customTxHash.trim())
  }

  // 重放交易
  const handleReplayTransaction = async (txHash: string) => {
    if (!selectedChain) {
      showMessage("error", "请先选择区块链")
      return
    }

    if (!isConnected || !address) {
      showMessage("error", "请先连接钱包")
      return
    }

    setLoading(true)
    try {
      showMessage("info", "正在获取交易信息...")

      // 获取原始交易
      const txInfo: TransactionInfo = await getTransaction(
        selectedChain.id,
        txHash
      )

      showMessage("info", "交易信息已获取，准备发起交易...")
      console.log("原始交易信息:", txInfo)

      // 重放交易
      const newTxHash = await replayTransaction(selectedChain.id, txInfo)

      showMessage(
        "success",
        `交易已发送! Hash: ${newTxHash.substring(0, 10)}...`
      )
      console.log("新交易 hash:", newTxHash)
    } catch (error: any) {
      console.error("交易失败:", error)
      showMessage("error", error.message || "交易失败")
    } finally {
      setLoading(false)
    }
  }

  // 显示消息
  const showMessage = (type: "success" | "error" | "info", text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 5000)
  }

  // 选择链
  const handleSelectChain = (chain: ChainConfig) => {
    setSelectedChain(chain)
    setSelectedProtocol(null)
  }

  // 选择协议
  const handleSelectProtocol = (protocol: ProtocolInfo) => {
    setSelectedProtocol(protocol)
  }

  // 切换协议展开状态
  const toggleProtocolExpansion = (protocolId: string) => {
    setExpandedProtocols((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(protocolId)) {
        newSet.delete(protocolId)
        // 如果收起的是当前选中的协议，清除选中状态
        if (selectedProtocol?.id === protocolId) {
          setSelectedProtocol(null)
        }
      } else {
        newSet.add(protocolId)
      }
      return newSet
    })
  }

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>🔗 DeFi 交易测试工具</h1>
          <p className="subtitle">测试多链 DeFi 协议的钱包弹框展示</p>
          <div className="wallet-section">
            <div className="connect-button">
              <ConnectButton />
            </div>
          </div>
        </header>

        {/* 消息提示 */}
        {message && (
          <div className={`message message-${message.type}`}>
            {message.text}
          </div>
        )}

        {/* 链选择 */}
        <section className="section section-compact">
          <h2 className="section-title">1. 选择区块链</h2>
          <div className="chain-list-compact">
            {chainConfigs.map((chain) => (
              <div
                key={chain.id}
                className={`chain-card-compact ${
                  selectedChain?.id === chain.id ? "selected" : ""
                }`}
                onClick={() => handleSelectChain(chain)}
              >
                <div className="chain-icon">{chain.icon}</div>
                <div className="chain-info">
                  <div className="chain-name">{chain.name}</div>
                  {selectedChain?.id === chain.id && isConnected && address && (
                    <div className="chain-address">
                      已连接: {address.substring(0, 6)}...
                      {address.substring(address.length - 4)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 自定义交易 hash */}
        {selectedChain && (
          <section className="section">
            <h2 className="section-title">2. 输入交易 Hash 进行测试</h2>
            <div className="custom-tx">
              <input
                type="text"
                className="input-tx-hash"
                placeholder={`输入 ${selectedChain.name} 交易 hash`}
                value={customTxHash}
                onChange={(e) => setCustomTxHash(e.target.value)}
                disabled={loading}
              />
              <button
                className="btn btn-primary"
                onClick={handleCustomTransaction}
                disabled={loading || !customTxHash.trim()}
              >
                {loading ? "处理中..." : "重放交易"}
              </button>
            </div>
            <p className="custom-tx-hint">
              💡 输入一个已完成的交易
              hash，工具会获取其原始数据并重新发起交易，用于测试钱包弹框
            </p>
          </section>
        )}

        {/* 协议选择 */}
        {selectedChain && isConnected && (
          <section className="section">
            <h2 className="section-title">3. 或选择协议方法测试</h2>
            <div className="protocol-list">
              {selectedChain.protocols.map((protocol) => (
                <div
                  key={protocol.id}
                  className={`protocol-card ${
                    selectedProtocol?.id === protocol.id ? "selected" : ""
                  }`}
                >
                  <div
                    className="protocol-header"
                    onClick={() => toggleProtocolExpansion(protocol.id)}
                  >
                    <div className="protocol-info">
                      <h3 className="protocol-name">{protocol.name}</h3>
                      <p className="protocol-description">
                        {protocol.description}
                      </p>
                      <div className="protocol-methods-count">
                        {protocol.methods.length} 个方法
                      </div>
                    </div>
                    <div className="protocol-toggle">
                      {expandedProtocols.has(protocol.id) ? "−" : "+"}
                    </div>
                  </div>

                  {expandedProtocols.has(protocol.id) && (
                    <div className="protocol-methods">
                      <h4 className="methods-title">协议方法</h4>
                      {protocol.methods.map((method) => (
                        <div key={method.id} className="method-card">
                          <div className="method-info">
                            <h5 className="method-name">{method.name}</h5>
                            <p className="method-description">
                              {method.description}
                            </p>
                            {method.txHash && (
                              <div className="method-hash">
                                示例 Hash: {method.txHash.substring(0, 10)}...
                              </div>
                            )}
                          </div>
                          <button
                            className="btn btn-secondary"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleSelectProtocol(protocol)
                              handleMethodTransaction(method)
                            }}
                            disabled={loading || !method.txHash}
                          >
                            {loading ? "处理中..." : "测试交易"}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <footer className="footer"></footer>
      </div>
    </div>
  )
}

export default App
