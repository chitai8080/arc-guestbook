import { defineChain } from "viem";
import { arcTestnet } from "viem/chains";
import { appEnv } from "./env";

export const appChain =
  appEnv.chainId === arcTestnet.id
    ? arcTestnet
    : defineChain({
        id: appEnv.chainId,
        name: "Custom Arc Chain",
        nativeCurrency: {
          name: "USDC",
          symbol: "USDC",
          decimals: 18,
        },
        rpcUrls: {
          default: {
            http: [appEnv.rpcUrl],
          },
        },
      });
