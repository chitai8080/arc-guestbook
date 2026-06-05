import { parseAbi } from "viem";
import { appEnv } from "./env";

export const guestbookAbi = parseAbi([
  "event MessagePosted(address indexed user, string message, uint256 timestamp)",
  "function postMessage(string message) external",
]);

export const messagePostedEvent = guestbookAbi[0];

export const guestbookAddress = appEnv.contractAddress as `0x${string}`;
