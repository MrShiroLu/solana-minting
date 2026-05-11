import { mintSPLToken } from "./mintSPL";
import { mintNFT } from "./mintNFT";

async function main() {
  const task = process.argv[2];

  if (task === "spl") {
    await mintSPLToken();
  } else if (task === "nft") {
    await mintNFT();
  } else {
    await mintSPLToken();
    await mintNFT();
  }
}

main().catch(console.error);