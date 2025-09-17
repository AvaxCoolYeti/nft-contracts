require("dotenv").config()
require("@nomicfoundation/hardhat-toolbox")

const {
  AVALANCHE_FUJI_RPC_URL = "https://api.avax-test.network/ext/bc/C/rpc",
  AVALANCHE_MAINNET_RPC_URL = "https://api.avax.network/ext/bc/C/rpc",
  PRIVATE_KEY = "0x0000000000000000000000000000000000000000000000000000000000000001",
  ETHERSCAN_API_KEY = "",
} = process.env

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: { enabled: true, runs: 200 },
      viaIR: false,
    },
  },
  networks: {
    hardhat: {},
    fuji: {
      url: AVALANCHE_FUJI_RPC_URL,
      chainId: 43113,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
    },
    avax: {
      url: AVALANCHE_MAINNET_RPC_URL,
      chainId: 43114,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
    },
  },
  etherscan: {
    apiKey: {
      avalancheFujiTestnet: ETHERSCAN_API_KEY,
      avalanche: ETHERSCAN_API_KEY,
    },
    customChains: [
      {
        network: "avalancheFujiTestnet",
        chainId: 43113,
        urls: {
          apiURL: "https://api.routescan.io/v2/network/testnet/evm/43113/etherscan",
          browserURL: "https://testnet.snowtrace.io",
        },
      },
      {
        network: "avalanche",
        chainId: 43114,
        urls: {
          apiURL: "https://api.routescan.io/v2/network/mainnet/evm/43114/etherscan",
          browserURL: "https://snowtrace.io",
        },
      },
    ],
  },
}


