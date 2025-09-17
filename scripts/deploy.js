require("dotenv").config()
const hre = require("hardhat")

async function verifyIfPossible(address, constructorArgs) {
  const apiKey = process.env.ETHERSCAN_API_KEY || ""
  const networkName = hre.network.name
  if (!apiKey) {
    console.log("[verify] ETHERSCAN_API_KEY no definido, omitiendo verificación")
    return
  }
  if (networkName === "hardhat" || networkName === "localhost") {
    console.log("[verify] Red local/hardhat detectada, omitiendo verificación")
    return
  }
  try {
    await hre.run("verify:verify", {
      address,
      constructorArguments: constructorArgs,
    })
    console.log("[verify] Contrato verificado en", networkName)
  } catch (err) {
    console.log("[verify] Verificación omitida o ya verificado:", err.message || err)
  }
}

async function main() {
  const baseURI = process.env.BASE_URI || "ipfs://BASE_CID/"
  const merkleRoot = process.env.MERKLE_ROOT || ""
  const whitelistPrice = process.env.WHITELIST_PRICE ? hre.ethers.parseEther(process.env.WHITELIST_PRICE) : null
  const publicPrice = process.env.PUBLIC_PRICE ? hre.ethers.parseEther(process.env.PUBLIC_PRICE) : null
  const startWhitelist = /^true$/i.test(process.env.START_WHITELIST || "")
  const startPublic = /^true$/i.test(process.env.START_PUBLIC || "")

  const [deployer] = await hre.ethers.getSigners()
  console.log("Desplegando con:", deployer.address, "en red:", hre.network.name)

  const CoolYeti = await hre.ethers.getContractFactory("CoolYeti")
  const contract = await CoolYeti.deploy(baseURI)
  const receipt = await contract.deploymentTransaction().wait(hre.network.name === "hardhat" ? 1 : 3)

  console.log("CoolYeti desplegado en:", await contract.getAddress())
  console.log("Tx hash:", receipt.hash)

  // Configuraciones post-deploy opcionales
  if (merkleRoot) {
    const tx = await contract.setMerkleRoot(merkleRoot)
    await tx.wait(1)
    console.log("Merkle root seteado:", merkleRoot)
  }

  if (whitelistPrice !== null && publicPrice !== null) {
    const tx = await contract.setPrices(whitelistPrice, publicPrice)
    await tx.wait(1)
    console.log("Precios seteados WL:", String(whitelistPrice), "PUB:", String(publicPrice))
  } else if (whitelistPrice !== null) {
    const tx = await contract.setWhitelistPrice(whitelistPrice)
    await tx.wait(1)
    console.log("Precio WL seteado:", String(whitelistPrice))
  } else if (publicPrice !== null) {
    const tx = await contract.setPublicPrice(publicPrice)
    await tx.wait(1)
    console.log("Precio PUB seteado:", String(publicPrice))
  }

  if (startWhitelist || startPublic) {
    const tx = await contract.togglePhases(startWhitelist, startPublic)
    await tx.wait(1)
    console.log("Fases activas -> WL:", startWhitelist, " PUB:", startPublic)
  }

  await verifyIfPossible(await contract.getAddress(), [baseURI])
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})


