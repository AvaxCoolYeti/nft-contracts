require("dotenv").config();
const fs = require("fs");
const { MerkleTree } = require("merkletreejs");
const keccak256 = require("keccak256");

function generateMerkleTree(whitelistFile) {
  console.log(`\n🔍 Generando Merkle Tree para: ${whitelistFile}`);
  
  // Leer archivo JSON
  const filePath = `scripts/whitelist/${whitelistFile}`;
  if (!fs.existsSync(filePath)) {
    throw new Error(`Archivo no encontrado: ${filePath}`);
  }
  
  const whitelist = JSON.parse(fs.readFileSync(filePath, "utf8"));
  
  if (!Array.isArray(whitelist) || whitelist.length === 0) {
    throw new Error("Lista de whitelist vacía o inválida");
  }
  
  console.log(`📋 Direcciones en whitelist: ${whitelist.length}`);
  
  // Generar hojas del árbol
  const leaves = whitelist.map(addr => keccak256(addr));
  
  // Crear Merkle Tree
  const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
  const root = tree.getHexRoot();
  
  console.log(`🌳 Merkle Root: ${root}`);
  console.log(`📊 Altura del árbol: ${tree.getDepth()}`);
  
  // Generar proofs para cada dirección (opcional, para testing)
  const proofs = {};
  whitelist.forEach((address, index) => {
    const proof = tree.getHexProof(leaves[index]);
    proofs[address] = proof;
  });
  
  // Guardar resultados
  const output = {
    merkleRoot: root,
    whitelistCount: whitelist.length,
    whitelist: whitelist,
    proofs: proofs,
    generatedAt: new Date().toISOString()
  };
  
  const outputFile = `scripts/whitelist/${whitelistFile.replace('.json', '_merkle.json')}`;
  fs.writeFileSync(outputFile, JSON.stringify(output, null, 2));
  
  console.log(`💾 Resultados guardados en: ${outputFile}`);
  console.log(`✅ Merkle Tree generado exitosamente!\n`);
  
  return root;
}

// Ejecutar si se llama directamente
if (require.main === module) {
  const fase = process.argv[2] || "fase1.json";
  
  try {
    const root = generateMerkleTree(fase);
    console.log(`🎯 Para usar este root en el contrato:`);
    console.log(`MERKLE_ROOT=${root}`);
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

module.exports = { generateMerkleTree };
