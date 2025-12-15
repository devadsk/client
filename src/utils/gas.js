import { ethers } from 'ethers';

export const getGasParameters = async (provider) => {
  try {
    const [block, priorityFee] = await Promise.all([
      provider.getBlock('latest'),
      provider.send('eth_maxPriorityFeePerGas', [])
    ]);

    const maxPriorityFeePerGas = ethers.parseUnits(
      Math.ceil(parseInt(priorityFee, 16) / 10 ** 9).toString(), 
      'gwei'
    );

    const maxFeePerGas = maxPriorityFeePerGas + 
      ethers.parseUnits((block.baseFeePerGas * 2n).toString(), 'wei');

    return {
      maxPriorityFeePerGas,
      maxFeePerGas,
      gasLimit: 500000n // Default gas limit
    };
  } catch (error) {
    console.error("Error getting gas params:", error);
    return {
      gasLimit: 500000n
    };
  }
};