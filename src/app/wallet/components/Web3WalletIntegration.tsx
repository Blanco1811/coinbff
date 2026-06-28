'use client';

import React, { useState, useEffect } from 'react';
import { useAppKitAccount, useAppKitProvider, useAppKitNetwork } from '@reown/appkit/react';
import { BrowserProvider, Contract, parseUnits } from 'ethers';
import { FaArrowsAltV } from 'react-icons/fa';
import { 
  UNISWAP_V2_ROUTER_ADDRESS, 
  CBFF_TOKEN_ADDRESS, 
  WETH_ADDRESS,
  ERC20_ABI,
  UNISWAP_V2_ROUTER_ABI,
  getTokenBalance,
  getQuote
} from '@/utils/web3-utils';
import './Web3WalletIntegration.css';

const Web3WalletIntegration: React.FC = () => {
  const { address, isConnected } = useAppKitAccount();
  const { walletProvider } = useAppKitProvider('eip155');
  const { chainId } = useAppKitNetwork();

  const [activeTab, setActiveTab] = useState<'swap' | 'liquidity'>('swap');
  const [cbffBalance, setCbffBalance] = useState('0');
  const [ethBalance, setEthBalance] = useState('0');
  const [isWrongNetwork, setIsWrongNetwork] = useState(false);

  const [amountIn, setAmountIn] = useState('');
  const [expectedOut, setExpectedOut] = useState('');
  const [isEthToCbff, setIsEthToCbff] = useState(true);
  
  const [isLoading, setIsLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (isConnected && chainId !== 1) {
      setIsWrongNetwork(true);
    } else {
      setIsWrongNetwork(false);
    }
  }, [chainId, isConnected]);

  // Fetch balances when connected
  useEffect(() => {
    if (isConnected && walletProvider && !isWrongNetwork) {
      loadBalances();
    }
  }, [isConnected, walletProvider, isWrongNetwork]);

  const loadBalances = async () => {
    if (!walletProvider || !address) return;
    try {
      const provider = new BrowserProvider(walletProvider as any);
      
      // ETH Balance
      const ethBal = await provider.getBalance(address);
      setEthBalance((Number(ethBal) / 1e18).toFixed(4));

      // CBFF Balance
      const cbffData = await getTokenBalance(provider, address, CBFF_TOKEN_ADDRESS);
      setCbffBalance(parseFloat(cbffData.formatted).toFixed(2));
    } catch (err) {
      console.error("Failed to load balances:", err);
    }
  };

  // Quoting logic when amount changes
  useEffect(() => {
    const fetchQuote = async () => {
      if (!amountIn || Number(amountIn) <= 0 || !walletProvider || isWrongNetwork) {
        setExpectedOut('');
        return;
      }
      try {
        const provider = new BrowserProvider(walletProvider as any);
        const path = isEthToCbff 
          ? [WETH_ADDRESS, CBFF_TOKEN_ADDRESS]
          : [CBFF_TOKEN_ADDRESS, WETH_ADDRESS];
          
        const quote = await getQuote(provider, amountIn, path);
        setExpectedOut(parseFloat(quote.formatted).toFixed(4));
      } catch (err: any) {
        console.error("Quote failed:", err);
        setExpectedOut('');
      }
    };
    
    // Simple debounce
    const timeout = setTimeout(fetchQuote, 500);
    return () => clearTimeout(timeout);
  }, [amountIn, isEthToCbff, walletProvider, isWrongNetwork]);

  const handleSwap = async () => {
    if (!walletProvider || !address) return;
    setIsLoading(true);
    setStatusMsg('Preparing transaction...');
    
    try {
      const provider = new BrowserProvider(walletProvider as any);
      const signer = await provider.getSigner();
      
      const router = new Contract(UNISWAP_V2_ROUTER_ADDRESS, UNISWAP_V2_ROUTER_ABI, signer);
      const deadline = Math.floor(Date.now() / 1000) + 60 * 20; // 20 mins
      
      if (isEthToCbff) {
        // ETH -> CBFF requires native ETH value
        setStatusMsg('Awaiting Swap Signature...');
        const value = parseUnits(amountIn, 18);
        const path = [WETH_ADDRESS, CBFF_TOKEN_ADDRESS];
        // Out min set to 0 for simplicity in this demo (No slippage protection!)
        const tx = await router.swapExactETHForTokens(0, path, address, deadline, {
          value: value
        });
        setStatusMsg('Swapping... Please wait.');
        await tx.wait();
      } else {
        // CBFF -> ETH requires approval first
        setStatusMsg('Awaiting CBFF Approval...');
        const tokenIn = new Contract(CBFF_TOKEN_ADDRESS, ERC20_ABI, signer);
        const amountToSwap = parseUnits(amountIn, 18); // Assumes CBFF has 18 decimals
        
        const approveTx = await tokenIn.approve(UNISWAP_V2_ROUTER_ADDRESS, amountToSwap);
        setStatusMsg('Approving... Please wait.');
        await approveTx.wait();
        
        setStatusMsg('Awaiting Swap Signature...');
        const path = [CBFF_TOKEN_ADDRESS, WETH_ADDRESS];
        const tx = await router.swapExactTokensForETH(amountToSwap, 0, path, address, deadline);
        setStatusMsg('Swapping... Please wait.');
        await tx.wait();
      }
      
      setStatusMsg('Swap Successful!');
      setAmountIn('');
      setExpectedOut('');
      loadBalances();
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err: any) {
      console.error(err);
      setStatusMsg(err.message?.substring(0, 40) || 'Transaction failed');
      setTimeout(() => setStatusMsg(''), 3000);
    }
    
    setIsLoading(false);
  };

  const handleAddLiquidity = async () => {
    if (!walletProvider || !address) return;
    setIsLoading(true);
    setStatusMsg('Preparing Add Liquidity...');
    
    try {
      const provider = new BrowserProvider(walletProvider as any);
      const signer = await provider.getSigner();
      
      // We will assume amountIn references ETH and expectedOut references CBFF based on inputs,
      // but typically we'd need dual inputs. For demo, we use a fixed paired amount or require user to have both fields filled.
      // E.g., user inputs ETH amount, we quote CBFF, and use both for Liquidity.
      const router = new Contract(UNISWAP_V2_ROUTER_ADDRESS, UNISWAP_V2_ROUTER_ABI, signer);
      const tokenIn = new Contract(CBFF_TOKEN_ADDRESS, ERC20_ABI, signer);

      const ethAmount = parseUnits(amountIn, 18);
      const cbffAmount = parseUnits(expectedOut || '0', 18);

      if (cbffAmount === 0n) throw new Error("No quote available for CBFF");

      setStatusMsg('Awaiting CBFF Approval...');
      const approveTx = await tokenIn.approve(UNISWAP_V2_ROUTER_ADDRESS, cbffAmount);
      await approveTx.wait();

      setStatusMsg('Awaiting Liquidity Signature...');
      const deadline = Math.floor(Date.now() / 1000) + 60 * 20;

      const tx = await router.addLiquidityETH(
        CBFF_TOKEN_ADDRESS,
        cbffAmount,
        0, // amountTokenMin
        0, // amountETHMin
        address,
        deadline,
        { value: ethAmount }
      );
      
      setStatusMsg('Adding Liquidity...');
      await tx.wait();
      
      setStatusMsg('Liquidity Added!');
      setAmountIn('');
      loadBalances();
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err: any) {
      console.error(err);
      setStatusMsg('Transaction failed');
      setTimeout(() => setStatusMsg(''), 3000);
    }
    setIsLoading(false);
  };

  return (
    <div className="web3-wallet-wrapper">
      <div className="glass-panel">
        <div className="panel-header">
          <h2 className="panel-title">CBFF Web3 Gateway</h2>
          {/* @ts-ignore - custom element */}
          <appkit-button size="md" />
        </div>

        {!isConnected ? (
          <div className="connect-prompt">
            <p>Connect your wallet to trade CBFF instantly through Uniswap.</p>
          </div>
        ) : isWrongNetwork ? (
          <div className="connect-prompt">
            <p style={{ color: '#ef4444' }}>Please switch to Ethereum Mainnet</p>
            {/* @ts-ignore - custom element */}
            <appkit-network-button />
          </div>
        ) : (
          <>
            <div className="wallet-section">
              <span className="section-label">Your Wallet</span>
              <div className="balance-card">
                <div className="token-info">
                  <div className="token-icon cbff">C</div>
                  <div className="token-details">
                    <span className="token-symbol">CBFF</span>
                    <span className="token-name">CoinBFF Token</span>
                  </div>
                </div>
                <div className="token-amount">{cbffBalance}</div>
              </div>
              
              <div className="balance-card">
                <div className="token-info">
                  <div className="token-icon">Ξ</div>
                  <div className="token-details">
                    <span className="token-symbol">ETH</span>
                    <span className="token-name">Ethereum</span>
                  </div>
                </div>
                <div className="token-amount">{ethBalance}</div>
              </div>
            </div>

            <div className="action-tabs">
              <button 
                className={`tab-btn ${activeTab === 'swap' ? 'active' : ''}`}
                onClick={() => setActiveTab('swap')}
              >
                Buy / Sell
              </button>
              <button 
                className={`tab-btn ${activeTab === 'liquidity' ? 'active' : ''}`}
                onClick={() => setActiveTab('liquidity')}
              >
                Liquidity
              </button>
            </div>

            <div className="action-area">
              {activeTab === 'swap' ? (
                <>
                  <div className="input-group">
                    <input 
                      type="number" 
                      className="amount-input" 
                      placeholder="0.0" 
                      value={amountIn}
                      onChange={(e) => setAmountIn(e.target.value)}
                    />
                    <div className="currency-badge">{isEthToCbff ? 'ETH' : 'CBFF'}</div>
                  </div>
                  
                  <div className="swap-arrows">
                    <button className="arrow-btn" onClick={() => {
                        setIsEthToCbff(!isEthToCbff);
                        setAmountIn('');
                      }}>
                      <FaArrowsAltV />
                    </button>
                  </div>
                  
                  <div className="input-group">
                    <input 
                      type="text" 
                      className="amount-input" 
                      placeholder="0.0" 
                      value={expectedOut} 
                      disabled
                    />
                    <div className="currency-badge">{isEthToCbff ? 'CBFF' : 'ETH'}</div>
                  </div>

                  {expectedOut && (
                    <div className="quote-info">
                      <span>Rate (Uniswap V2)</span>
                      <span>1 {isEthToCbff ? 'ETH' : 'CBFF'} = {(Number(expectedOut)/Number(amountIn)).toFixed(4)} {isEthToCbff ? 'CBFF' : 'ETH'}</span>
                    </div>
                  )}

                  <button 
                    className="action-button" 
                    onClick={handleSwap}
                    disabled={isLoading || !amountIn || Number(amountIn) <= 0}
                  >
                    {isLoading ? <><span className="loading-spinner"></span> {statusMsg}</> : 'Swap Now'}
                  </button>
                </>
              ) : (
                <>
                  <div className="input-group">
                    <input 
                      type="number" 
                      className="amount-input" 
                      placeholder="ETH Amount" 
                      value={amountIn}
                      onChange={(e) => {
                        setAmountIn(e.target.value);
                        setIsEthToCbff(true); // force ETH -> CBFF quote for pairing
                      }}
                    />
                    <div className="currency-badge">ETH</div>
                  </div>

                  <div className="swap-arrows" style={{color: '#94a3b8', fontSize: '1.2rem', margin: '4px 0'}}>+</div>

                  <div className="input-group">
                    <input 
                      type="text" 
                      className="amount-input" 
                      placeholder="CBFF Amount" 
                      value={expectedOut} 
                      disabled 
                    />
                    <div className="currency-badge">CBFF</div>
                  </div>

                  <button 
                    className="action-button" 
                    onClick={handleAddLiquidity}
                    disabled={isLoading || !amountIn || Number(amountIn) <= 0 || !expectedOut}
                  >
                    {isLoading ? <><span className="loading-spinner"></span> {statusMsg}</> : 'Add Liquidity'}
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Web3WalletIntegration;
