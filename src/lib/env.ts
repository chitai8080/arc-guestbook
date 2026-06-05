function parseStartBlock(value: string | undefined) {
  if (!value) return 0n;
  const normalized = value.trim();
  if (!normalized) return 0n;

  try {
    return BigInt(normalized);
  } catch {
    return 0n;
  }
}

export const appEnv = {
  chainId: Number(import.meta.env.VITE_CHAIN_ID || "5042002"),
  rpcUrl: import.meta.env.VITE_RPC_URL || "https://rpc.testnet.arc.network",
  contractAddress: (import.meta.env.VITE_CONTRACT_ADDRESS || "").trim(),
  contractDeployBlock: parseStartBlock(import.meta.env.VITE_CONTRACT_DEPLOY_BLOCK),
};

export const hasContractAddress = appEnv.contractAddress.length > 0;
