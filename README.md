# solana-minting

Week 2 assignment — minting an SPL token and an NFT using MPL Core on Solana devnet.

## Structure

| File | Description |
|---|---|
| `mintSPL.ts` | Mints a custom SPL token using `@solana/spl-token` |
| `mintNFT.ts` | Mints an NFT using `@metaplex-foundation/mpl-core` with the Attributes plugin |
| `index.ts` | Entry point — routes to `spl`, `nft`, or both |

## Setup

```bash
npm install
```

Set up your wallet by adding your private key to `.env`:

```
PRIVATE_KEY=[1,2,3,...]
```

Or generate a new one:

```bash
solana-keygen new --outfile wallet.json
```

Get devnet SOL from https://faucet.solana.com.

## Usage

```bash
npm run spl    # mint SPL token
npm run nft    # mint NFT
npm start      # run both
```

## Task 1 — SPL Token

Mints 1000 tokens (6 decimals) on devnet.

- `freeze authority` is set to `null` — no one can freeze token accounts
- `mint authority` is the payer — only the wallet owner can mint more
- Uses an Associated Token Account (ATA) to hold the minted supply

## Task 2 — NFT with MPL Core

Mints an NFT using the MPL Core standard with the **Attributes** plugin.

MPL Core stores all data (metadata + plugins) in a single account, unlike the old Token Metadata standard which required separate Metadata and Edition accounts.

The **Attributes** plugin stores on-chain key-value pairs directly in the asset account — no external URI dependency for reading trait data.

```
type  → Warrior
level → 1
power → 42
realm → Devnet
```
