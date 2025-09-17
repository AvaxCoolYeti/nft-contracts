# 🐾 Avax Cool Yeti - Contrato NFT

Contrato NFT ERC721A para la colección **Avax Cool Yeti** en Avalanche C-Chain.

## 📋 Características

- **ERC721A**: Optimizado para minteo múltiple con gas eficiente
- **Whitelist**: Sistema de preventa con Merkle Tree
- **Fases de venta**: Whitelist y venta pública
- **Límites por wallet**: Control de cantidad por usuario
- **Supply ajustable**: Cambiar cantidad máxima de NFTs
- **Pausa/Unpause**: Control de emergencia
- **Metadata IPFS**: Almacenamiento descentralizado

## 🚀 Configuración

### Instalación
```bash
npm install
```

### Variables de entorno (.env)
```bash
PRIVATE_KEY=0xTU_LLAVE_PRIVADA
AVALANCHE_FUJI_RPC_URL=https://api.avax-test.network/ext/bc/C/rpc
AVALANCHE_MAINNET_RPC_URL=https://api.avax.network/ext/bc/C/rpc
ETHERSCAN_API_KEY=TU_API_KEY

# Config del contrato
BASE_URI=ipfs://QmTuCID/
MERKLE_ROOT=0x
WHITELIST_PRICE=0.5
PUBLIC_PRICE=1
START_WHITELIST=false
START_PUBLIC=false
CONTRACT_ADDRESS=0x...
```

## 📦 Scripts disponibles

### Compilación y testing
```bash
npm run compile          # Compilar contratos
npm run test            # Ejecutar tests
npm run clean           # Limpiar cache y artifacts
```

### Despliegue
```bash
npm run deploy:fuji     # Deploy en Fuji testnet
npm run deploy:avax     # Deploy en Avalanche mainnet
```

### Verificación
```bash
npm run verify:fuji     # Verificar contrato en Fuji
npm run verify:avax     # Verificar contrato en Avalanche
```

### Whitelist (Merkle Tree)
```bash
npm run merkle:fase1    # Generar Merkle Tree para fase1.json
npm run merkle:fase2    # Generar Merkle Tree para fase2.json
npm run setmerkle:fase1 # Setear Merkle Root fase1 en contrato
npm run setmerkle:fase2 # Setear Merkle Root fase2 en contrato
```

## 🎯 Funciones del contrato

### 📊 Información pública
```solidity
// Información básica
string public name = "Avax Cool Yeti";
string public symbol = "ACY";
uint256 public maxSupply = 8888;
uint256 public totalSupply(); // Total minteado

// Precios
uint256 public whitelistPrice = 0.5 ether; // 0.5 AVAX
uint256 public publicPrice = 1 ether;      // 1 AVAX

// Límites por wallet
uint256 public maxPerWalletWhitelist = 3;
uint256 public maxPerWalletPublic = 5;

// Estados
bool public whitelistActive;
bool public publicActive;
bool public paused;
bytes32 public merkleRoot;
```

### 🎮 Funciones de minteo
```solidity
// Minteo whitelist (requiere proof)
function mintWhitelist(uint256 quantity, bytes32[] calldata proof) external payable;

// Minteo público
function mintPublic(uint256 quantity) external payable;
```

### ⚙️ Funciones de administración (solo owner)
```solidity
// Configurar whitelist
function setMerkleRoot(bytes32 _root) external;
function setWhitelistAddresses(address[] calldata addrs, bool allowed) external;

// Configurar precios
function setPrices(uint256 _whitelistPrice, uint256 _publicPrice) external;
function setWhitelistPrice(uint256 _price) external;
function setPublicPrice(uint256 _price) external;

// Configurar límites
function setLimits(uint256 _wlMax, uint256 _pubMax) external;

// Configurar supply
function setSupply(uint256 _newMaxSupply) external;

// Configurar metadata
function setBaseURI(string calldata _base) external;

// Control de fases
function togglePhases(bool _whitelistActive, bool _publicActive) external;

// Control de emergencia
function pause() external;
function unpause() external;

// Retirar fondos
function withdraw(address payable to) external;
```

## 🔧 Ejemplos de uso

### Deploy del contrato
```javascript
// 1. Deploy básico
npm run deploy:fuji

// 2. Deploy con configuración
// Editar .env con:
BASE_URI=ipfs://QmTuCID/
WHITELIST_PRICE=0.5
PUBLIC_PRICE=1
START_WHITELIST=true
```

### Configurar whitelist

#### Opción A: Merkle Tree (recomendado para listas grandes)
```javascript
// 1. Generar Merkle Tree
npm run merkle:fase1

// 2. Setear en contrato
npm run setmerkle:fase1

// 3. Usuario mintea con proof
const proof = await getProofFromAPI(userAddress);
await contract.mintWhitelist(1, proof);
```

#### Opción B: Whitelist on-chain (para listas pequeñas)
```javascript
// Cargar direcciones directamente
const addresses = ["0x1111...", "0x2222...", "0x3333..."];
await contract.setWhitelistAddresses(addresses, true);

// Usuario mintea (proof vacío)
await contract.mintWhitelist(1, []);
```

### Cambiar configuración
```javascript
// Cambiar precios
await contract.setPrices(ethers.parseEther("0.3"), ethers.parseEther("0.8"));

// Cambiar supply
await contract.setSupply(10000);

// Activar fases
await contract.togglePhases(true, false); // Solo whitelist
await contract.togglePhases(false, true); // Solo público
await contract.togglePhases(true, true);  // Ambas activas
```

## 📁 Estructura de archivos

```
├── contracts/
│   └── CoolYeti.sol              # Contrato principal
├── scripts/
│   ├── deploy.js                 # Script de despliegue
│   ├── generateMerkle.js         # Generar Merkle Tree
│   ├── setMerkleRoot.js          # Setear Merkle Root
│   └── whitelist/
│       ├── fase1.json            # Whitelist fase 1 (10 direcciones)
│       └── fase2.json            # Whitelist fase 2 (5 direcciones)
├── hardhat.config.js             # Configuración Hardhat
├── package.json                  # Dependencias y scripts
└── .env                          # Variables de entorno
```

## 🔒 Seguridad

### Whitelist
- **Merkle Tree**: Validación criptográfica en el contrato
- **On-chain**: Direcciones almacenadas en el contrato
- **Imposible bypass**: El contrato valida internamente

### Controles de acceso
- **Solo owner**: Funciones administrativas
- **ReentrancyGuard**: Protección contra ataques
- **Pausa**: Control de emergencia

## 💰 Costos de gas

### Despliegue
- **Contrato**: ~2-3M gas (~0.05-0.1 AVAX)

### Configuración
- **setMerkleRoot**: ~50K gas (~0.001 AVAX)
- **setWhitelistAddresses**: ~20K gas por dirección
- **setPrices**: ~30K gas (~0.001 AVAX)

### Minteo
- **ERC721A**: Optimizado para minteo múltiple
- **1 NFT**: ~100K gas
- **5 NFTs**: ~200K gas (vs 500K con ERC721 estándar)

## 🎨 Metadata

### Estructura JSON
```json
{
  "name": "Cool Yeti #123",
  "description": "Un Yeti de las montañas nevadas de Avax",
  "image": "ipfs://Qm.../123.png",
  "attributes": [
    { "trait_type": "Rarity", "value": "Legendary" },
    { "trait_type": "Background", "value": "Snow Storm" }
  ]
}
```

### IPFS
- **Base URI**: `ipfs://QmTuCID/`
- **Token URI**: `ipfs://QmTuCID/123.json`
- **Imagen**: `ipfs://QmTuCID/123.png`

## 🚨 Troubleshooting

### Error: "Not whitelisted"
- Verificar que la dirección esté en la whitelist
- Verificar que el proof sea correcto
- Verificar que el Merkle Root esté seteado

### Error: "Exceeds supply"
- Verificar que no se haya alcanzado el maxSupply
- Usar `setSupply()` para aumentar si es necesario

### Error: "WL limit" / "Public limit"
- Verificar límites por wallet
- Usar `setLimits()` para ajustar si es necesario

## 📞 Soporte

Para dudas o problemas:
1. Revisar este README
2. Verificar logs de transacciones
3. Consultar documentación de Hardhat/Ethers

---

**Desarrollado para Avax Cool Yeti** 🐾❄️
