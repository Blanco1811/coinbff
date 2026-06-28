import { BrowserProvider, Contract, parseUnits, formatUnits } from 'ethers';

export const UNISWAP_V2_ROUTER_ADDRESS = '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D';
export const CBFF_TOKEN_ADDRESS = '0xb25dB15194E9BCd6d5dbD4dac3A04c07AF7b66ce';
export const WETH_ADDRESS = '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'; 

export const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function approve(address spender, uint256 amount) public returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)'
];

export const UNISWAP_V2_ROUTER_ABI = [
  'function getAmountsOut(uint amountIn, address[] memory path) public view returns (uint[] memory amounts)',
  'function swapExactETHForTokens(uint amountOutMin, address[] calldata path, address to, uint deadline) external payable returns (uint[] memory amounts)',
  'function swapExactTokensForETH(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)',
  'function addLiquidityETH(address token, uint amountTokenDesired, uint amountTokenMin, uint amountETHMin, address to, uint deadline) external payable returns (uint amountToken, uint amountETH, uint liquidity)'
];

export async function getTokenBalance(provider: BrowserProvider, address: string, tokenAddress: string) {
  const contract = new Contract(tokenAddress, ERC20_ABI, provider);
  const balance = await contract.balanceOf(address);
  const decimals = await contract.decimals();
  return {
    raw: balance,
    formatted: formatUnits(balance, decimals)
  };
}

export async function getQuote(provider: BrowserProvider, amountIn: string, path: string[]) {
  // We need decimals for the input token
  const tokenInContract = new Contract(path[0], ERC20_ABI, provider);
  const tokenOutContract = new Contract(path[1], ERC20_ABI, provider);
  
  const decimalsIn = await tokenInContract.decimals();
  const decimalsOut = await tokenOutContract.decimals();
  
  const parsedAmountIn = parseUnits(amountIn, decimalsIn);
  
  const router = new Contract(UNISWAP_V2_ROUTER_ADDRESS, UNISWAP_V2_ROUTER_ABI, provider);
  const amounts = await router.getAmountsOut(parsedAmountIn, path);
  
  return {
    raw: amounts[1],
    formatted: formatUnits(amounts[1], decimalsOut)
  };
}
