# 🐾 Avax Cool Yeti - NFT Contract

ERC721A NFT contract for the **Avax Cool Yeti** collection on Avalanche C-Chain.

## 📋 Features

- **ERC721A**: Optimized for batch minting with gas efficiency
- **Whitelist**: Presale system with Merkle Tree
- **Sale phases**: Whitelist and public sale
- **Wallet limits**: Control quantity per user
- **Adjustable supply**: Change maximum NFT quantity
- **Pause/Unpause**: Emergency control
- **IPFS metadata**: Decentralized storage

## 🚀 Setup

### Installation
```bash
npm install
```

### Environment variables (.env)
```bash
PRIVATE_KEY=0xYOUR_PRIVATE_KEY
AVALANCHE_FUJI_RPC_URL=https://api.avax-test.network/ext/bc/C/rpc
AVALANCHE_MAINNET_RPC_URL=https://api.avax.network/ext/bc/C/rpc
ETHERSCAN_API_KEY=YOUR_API_KEY

# Contract config
BASE_URI=ipfs://QmYourCid/
MERKLE_ROOT=0x
WHITELIST_PRICE=0.5
PUBLIC_PRICE=1
START_WHITELIST=false
START_PUBLIC=false
CONTRACT_ADDRESS=0x...
```

## 📦 Available Scripts

### Compilation and testing
```bash
npm run compile          # Compile contracts
npm run test            # Run tests
npm run clean           # Clean cache and artifacts
```

### Deployment
```bash
npm run deploy:fuji     # Deploy to Fuji testnet
npm run deploy:avax     # Deploy to Avalanche mainnet
```

### Verification
```bash
npm run verify:fuji     # Verify contract on Fuji
npm run verify:avax     # Verify contract on Avalanche
```

### Whitelist (Merkle Tree)
```bash
npm run merkle:fase1    # Generate Merkle Tree for fase1.json
npm run merkle:fase2    # Generate Merkle Tree for fase2.json
npm run setmerkle:fase1 # Set Merkle Root fase1 in contract
npm run setmerkle:fase2 # Set Merkle Root fase2 in contract
```

## 🎯 Contract Functions

### 📊 Public information
```solidity
// Basic information
string public name = "Avax Cool Yeti";
string public symbol = "ACY";
uint256 public maxSupply = 8888;
uint256 public totalSupply(); // Total minted

// Prices
uint256 public whitelistPrice = 0.5 ether; // 0.5 AVAX
uint256 public publicPrice = 1 ether;      // 1 AVAX

// Wallet limits
uint256 public maxPerWalletWhitelist = 3;
uint256 public maxPerWalletPublic = 5;

// States
bool public whitelistActive;
bool public publicActive;
bool public paused;
bytes32 public merkleRoot;
```

### 🎮 Minting functions
```solidity
// Whitelist minting (requires proof)
function mintWhitelist(uint256 quantity, bytes32[] calldata proof) external payable;

// Public minting
function mintPublic(uint256 quantity) external payable;
```

### ⚙️ Administration functions (owner only)
```solidity
// Configure whitelist
function setMerkleRoot(bytes32 _root) external;
function setWhitelistAddresses(address[] calldata addrs, bool allowed) external;

// Configure prices
function setPrices(uint256 _whitelistPrice, uint256 _publicPrice) external;
function setWhitelistPrice(uint256 _price) external;
function setPublicPrice(uint256 _price) external;

// Configure limits
function setLimits(uint256 _wlMax, uint256 _pubMax) external;

// Configure supply
function setSupply(uint256 _newMaxSupply) external;

// Configure metadata
function setBaseURI(string calldata _base) external;

// Phase control
function togglePhases(bool _whitelistActive, bool _publicActive) external;

// Emergency control
function pause() external;
function unpause() external;

// Withdraw funds
function withdraw(address payable to) external;
```

## 🔧 Usage Examples

### Contract deployment
```javascript
// 1. Basic deployment
npm run deploy:fuji

// 2. Deployment with configuration
// Edit .env with:
BASE_URI=ipfs://QmYourCid/
WHITELIST_PRICE=0.5
PUBLIC_PRICE=1
START_WHITELIST=true
```

### Configure whitelist

#### Option A: Merkle Tree (recommended for large lists)
```javascript
// 1. Generate Merkle Tree
npm run merkle:fase1

// 2. Set in contract
npm run setmerkle:fase1

// 3. User mints with proof
const proof = await getProofFromAPI(userAddress);
await contract.mintWhitelist(1, proof);
```

#### Option B: On-chain whitelist (for small lists)
```javascript
// Load addresses directly
const addresses = ["0x1111...", "0x2222...", "0x3333..."];
await contract.setWhitelistAddresses(addresses, true);

// User mints (empty proof)
await contract.mintWhitelist(1, []);
```

### Change configuration
```javascript
// Change prices
await contract.setPrices(ethers.parseEther("0.3"), ethers.parseEther("0.8"));

// Change supply
await contract.setSupply(10000);

// Activate phases
await contract.togglePhases(true, false); // Whitelist only
await contract.togglePhases(false, true); // Public only
await contract.togglePhases(true, true);  // Both active
```

## 📁 File Structure

```
├── contracts/
│   └── CoolYeti.sol              # Main contract
├── scripts/
│   ├── deploy.js                 # Deployment script
│   ├── generateMerkle.js         # Generate Merkle Tree
│   ├── setMerkleRoot.js          # Set Merkle Root
│   └── whitelist/
│       ├── fase1.json            # Whitelist phase 1 (10 addresses)
│       └── fase2.json            # Whitelist phase 2 (5 addresses)
├── hardhat.config.js             # Hardhat configuration
├── package.json                  # Dependencies and scripts
└── .env                          # Environment variables
```

## 🔒 Security

### Whitelist
- **Merkle Tree**: Cryptographic validation in contract
- **On-chain**: Addresses stored in contract
- **Bypass impossible**: Contract validates internally

### Access controls
- **Owner only**: Administrative functions
- **ReentrancyGuard**: Protection against attacks
- **Pause**: Emergency control

## 💰 Gas Costs

### Deployment
- **Contract**: ~2-3M gas (~0.05-0.1 AVAX)

### Configuration
- **setMerkleRoot**: ~50K gas (~0.001 AVAX)
- **setWhitelistAddresses**: ~20K gas per address
- **setPrices**: ~30K gas (~0.001 AVAX)

### Minting
- **ERC721A**: Optimized for batch minting
- **1 NFT**: ~100K gas
- **5 NFTs**: ~200K gas (vs 500K with standard ERC721)

## 🎨 Metadata

### JSON Structure
```json
{
  "name": "Cool Yeti #123",
  "description": "A Yeti from the snowy mountains of Avax",
  "image": "ipfs://Qm.../123.png",
  "attributes": [
    { "trait_type": "Rarity", "value": "Legendary" },
    { "trait_type": "Background", "value": "Snow Storm" }
  ]
}
```

### IPFS
- **Base URI**: `ipfs://QmYourCid/`
- **Token URI**: `ipfs://QmYourCid/123.json`
- **Image**: `ipfs://QmYourCid/123.png`

## 🚨 Troubleshooting

### Error: "Not whitelisted"
- Verify address is in whitelist
- Verify proof is correct
- Verify Merkle Root is set

### Error: "Exceeds supply"
- Verify maxSupply hasn't been reached
- Use `setSupply()` to increase if needed

### Error: "WL limit" / "Public limit"
- Verify wallet limits
- Use `setLimits()` to adjust if needed

## 📞 Support

For questions or issues:
1. Review this README
2. Check transaction logs
3. Consult Hardhat/Ethers documentation

---

**Developed for Avax Cool Yeti** 🐾❄️
