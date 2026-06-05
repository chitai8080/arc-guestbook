import { createConfig, http } from "wagmi";
import { injected } from "wagmi/connectors";
import { appChain } from "./chain";
import { appEnv } from "./env";

export const wagmiConfig = createConfig({
  chains: [appChain],
  connectors: [injected()],
  transports: {
    [appChain.id]: http(appEnv.rpcUrl),
  },
});
