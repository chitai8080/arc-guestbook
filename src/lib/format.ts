export function shortenAddress(address: string) {
  if (!address || address.length < 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatUnixTimestamp(timestamp: bigint) {
  const date = new Date(Number(timestamp) * 1000);
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "medium",
  }).format(date);
}

export function getTxExplorerUrl(txHash: string) {
  return `https://testnet.arcscan.app/tx/${txHash}`;
}
