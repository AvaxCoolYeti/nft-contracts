# ✅ TODO.md – Contrato NFT Avax Cool Yeti

Este archivo define las tareas necesarias para crear y desplegar el contrato NFT de **Avax Cool Yeti** en Avalanche.  

---

## 1. Diseño General del NFT  

- [ ] **Colección limitada:**  
  - Total: **8.888 NFTs**  
  - Nombre: **Avax Cool Yeti**  
  - Símbolo: **ACY**  
  - Metadata alojada en **IPFS** (cada Yeti tiene imagen, rareza, atributos)  

- [ ] **Fases de venta:**  
  1. **Whitelist Sale** (precio reducido)  
  2. **Public Sale** (precio fijo)  

- [ ] **Rarezas aleatorias en minteo**  
  - Usar `keccak256` + `block.timestamp` + `msg.sender` para asignar rarezas  
  - Posibles categorías: **Common, Rare, Epic, Legendary, Mythic**  

---

## 2. Whitelist (preventa)  

Queremos que los early adopters compren antes a menor precio.  

### 🔹 Estrategia recomendada: **Merkle Tree**  

#### ¿Por qué?  
- Meter miles de direcciones sin llenar el contrato  
- Mucho más barato en gas que guardar 8.888 wallets en cadena  
- Es el estándar de proyectos grandes  

#### Pasos técnicos:  

1. **Preparar lista de direcciones whitelist**  
   - Crear un archivo `.json` con las wallets aprobadas  

   ```json
   [
     "0x1111111111111111111111111111111111111111",
     "0x2222222222222222222222222222222222222222",
     "0x3333333333333333333333333333333333333333"
   ]
   ```

2. **Generar Merkle Root (off-chain)**  
   - Usar un script en Node.js con `merkletreejs`  

   ```js
   const { MerkleTree } = require("merkletreejs")
   const keccak256 = require("keccak256")

   const whitelist = [
     "0x1111111111111111111111111111111111111111",
     "0x2222222222222222222222222222222222222222",
   ]

   const leaves = whitelist.map(addr => keccak256(addr))
   const tree = new MerkleTree(leaves, keccak256, { sortPairs: true })
   const root = tree.getHexRoot()

   console.log("Merkle Root:", root)
   ```

   - Ese `root` se carga en el contrato (`setMerkleRoot()`).  

3. **Validar al mintear**  
   - Cada usuario obtiene su `proof` del backend  
   - Llama a `mintWhitelist(proof)`  
   - El contrato valida con `MerkleProof.verify()` si pertenece  

---

## 3. Funciones del contrato  

- [ ] **mintWhitelist(bytes32[] calldata proof)**  
  - Solo válido si está en whitelist  
  - Precio reducido (ej: `0.5 AVAX`)  
  - Límite de compra por wallet (ej: 3 NFTs)  

- [ ] **mintPublic()**  
  - Abierto a todos  
  - Precio fijo (ej: `1 AVAX`)  
  - Límite de compra por wallet (ej: 5 NFTs)  

- [ ] **Owner controls:**  
  - `pause()/unpause()` → Pausar minteo en emergencias  
  - `setBaseURI()` → Cambiar metadata en caso de update  
  - `setPrices(uint256 _whitelistPrice, uint256 _publicPrice)` → Modificar precios  
  - `setMerkleRoot(bytes32 _root)` → Actualizar whitelist  

- [ ] **Withdraw**  
  - El owner puede retirar los fondos recaudados al wallet de la plataforma  

---

## 4. Rarezas y Metadata  

- [ ] Preparar imágenes de Yetis en carpetas por rareza  
  - Common, Rare, Epic, Legendary, Mythic  
- [ ] Generar metadata JSON para cada NFT (con atributos y rarity score)  
- [ ] Subir todo a IPFS (ej: Pinata)  
- [ ] Guardar `baseURI` en el contrato  

Ejemplo metadata JSON:  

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

---

## 5. Seguridad  

- [ ] Usar **OpenZeppelin ERC721A o ERC721Enumerable**  
- [ ] Proteger con **ReentrancyGuard** en pagos  
- [ ] Validar `msg.value` al mintear  
- [ ] Límite total de supply = 8888  
- [ ] Testear con Hardhat en Avalanche Fuji Testnet  

---

## 6. Roadmap de desarrollo  

1. [ ] Crear repo en GitHub  
2. [ ] Implementar contrato básico ERC721  
3. [ ] Añadir lógica de whitelist con Merkle Tree  
4. [ ] Añadir funciones de whitelist mint y public mint  
5. [ ] Integrar metadata desde IPFS  
6. [ ] Configurar precios y fases  
7. [ ] Desplegar en Fuji (testnet Avalanche)  
8. [ ] Testear con 100 wallets de prueba  
9. [ ] Deploy en mainnet Avalanche  
