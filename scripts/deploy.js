const hre = require("hardhat");

async function main() {
  const Medico = await hre.ethers.getContractFactory("Medico");
  const medico = await Medico.deploy();
  await medico.waitForDeployment();
  const address = await medico.getAddress();
  console.log("Medico deployed to:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
