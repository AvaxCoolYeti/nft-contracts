require("dotenv").config();
const hre = require("hardhat");
const fs = require("fs");

async function setMerkleRoot(contractAddress, merkleRoot) {
  console.log(`\n🚀 Configurando Merkle Root en contrato: ${contractAddress}`);
  console.log(`🌳 Merkle Root: ${merkleRoot}`);
  
  const [deployer] = await hre.ethers.getSigners();
  console.log(`👤 Desplegando con: ${deployer.address}`);
  console.log(`🌐 Red: ${hre.network.name}`);
  
  // Conectar al contrato
  const contract = await hre.ethers.getContractAt("CoolYeti", contractAddress);
  
  // Verificar que somos el owner
  const owner = await contract.owner();
  if (owner.toLowerCase() !== deployer.address.toLowerCase()) {
    throw new Error(`❌ Solo el owner puede setear Merkle Root. Owner: ${owner}`);
  }
  
  // Setear Merkle Root
  console.log(`⏳ Enviando transacción...`);
  const tx = await contract.setMerkleRoot(merkleRoot);
  console.log(`📝 Tx hash: ${tx.hash}`);
  
  // Esperar confirmación
  console.log(`⏳ Esperando confirmación...`);
  const receipt = await tx.wait();
  
  console.log(`✅ Merkle Root configurado exitosamente!`);
  console.log(`⛽ Gas usado: ${receipt.gasUsed.toString()}`);
  console.log(`💰 Gas price: ${tx.gasPrice?.toString() || 'N/A'}`);
  
  // Verificar que se seteo correctamente
  const currentRoot = await contract.merkleRoot();
  console.log(`🔍 Root actual en contrato: ${currentRoot}`);
  
  if (currentRoot === merkleRoot) {
    console.log(`✅ Verificación exitosa: Root coincide!`);
  } else {
    console.log(`❌ Error: Root no coincide!`);
  }
}

async function setMerkleFromFile(contractAddress, whitelistFile) {
  console.log(`\n📁 Cargando Merkle Root desde archivo: ${whitelistFile}`);
  
  const merkleFile = `scripts/whitelist/${whitelistFile.replace('.json', '_merkle.json')}`;
  
  if (!fs.existsSync(merkleFile)) {
    throw new Error(`❌ Archivo Merkle no encontrado: ${merkleFile}`);
  }
  
  const merkleData = JSON.parse(fs.readFileSync(merkleFile, "utf8"));
  const merkleRoot = merkleData.merkleRoot;
  
  console.log(`📋 Whitelist: ${merkleData.whitelistCount} direcciones`);
  console.log(`📅 Generado: ${merkleData.generatedAt}`);
  
  await setMerkleRoot(contractAddress, merkleRoot);
}

// Ejecutar si se llama directamente
if (require.main === module) {
  const contractAddress = process.env.CONTRACT_ADDRESS;
  const whitelistFile = process.argv[2];
  
  if (!contractAddress) {
    console.error("❌ Error: CONTRACT_ADDRESS no definido en .env");
    process.exit(1);
  }
  
  if (!whitelistFile) {
    console.error("❌ Error: Especifica el archivo de whitelist");
    console.error("📖 Uso: node scripts/setMerkleRoot.js fase1.json");
    console.error("📖 O: node scripts/setMerkleRoot.js fase2.json");
    process.exit(1);
  }
  
  setMerkleFromFile(contractAddress, whitelistFile)
    .then(() => {
      console.log(`\n🎉 Proceso completado exitosamente!`);
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Error:", error.message);
      process.exit(1);
    });
}

module.exports = { setMerkleRoot, setMerkleFromFile };
