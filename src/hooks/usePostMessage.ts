import { useMemo } from "react";
import { hasContractAddress } from "../lib/env";
import { guestbookAbi, guestbookAddress } from "../lib/contract";
import { useWaitForTransactionReceipt, useWriteContract } from "wagmi";

export function usePostMessage() {
  const { data: hash, error, isPending, writeContract } = useWriteContract();

  const {
    isLoading: isConfirming,
    isSuccess,
    isError: isConfirmError,
    error: confirmError,
  } = useWaitForTransactionReceipt({
    hash,
    query: {
      enabled: Boolean(hash),
    },
  });

  const postMessage = (message: string) => {
    if (!hasContractAddress) {
      return;
    }

    writeContract({
      address: guestbookAddress,
      abi: guestbookAbi,
      functionName: "postMessage",
      args: [message],
    });
  };

  return {
    postMessage,
    txHash: hash,
    isPending,
    isConfirming,
    isSuccess,
    isError: Boolean(error) || isConfirmError,
    errorMessage: error?.message || confirmError?.message,
    canPost: hasContractAddress,
    statusText: useMemo(() => {
      if (!hasContractAddress) return "Contract address is missing in env.";
      if (isPending) return "Please confirm the transaction in your wallet.";
      if (isConfirming) return "Transaction submitted. Waiting for confirmation...";
      if (isSuccess) return "Message posted successfully.";
      return "";
    }, [hasContractAddress, isPending, isConfirming, isSuccess]),
  };
}
