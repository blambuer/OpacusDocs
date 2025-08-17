require("@nomicfoundation/hardhat-toolbox");
require('dotenv').config();

module.exports = {
  solidity: "0.8.21",
  networks: {
    og_testnet: {
      url: process.env.OG_RPC_URL,
      accounts: [process.env.PRIVATE_KEY]
    }
  }
};