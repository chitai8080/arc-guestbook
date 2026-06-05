export type GuestbookEntry = {
  blockNumber: bigint;
  txHash: string;
  user: string;
  message: string;
  timestamp: bigint;
};
