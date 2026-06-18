const hre = require("hardhat");

async function main() {
  const [owner] = await hre.ethers.getSigners();
  const to = "0x097474D3327e4A44ECfCeff748acC0aa35addf80";
  const tx = await owner.sendTransaction({
    to: to,
    value: hre.ethers.parseEther("10"),
  });
  console.log("Tx hash:", tx.hash);
  await tx.wait();
  console.log("Sent 10 ETH to", to);
  const bal = await hre.ethers.provider.getBalance(to);
  console.log("Recipient balance:", hre.ethers.formatEther(bal), "ETH");
}

main().catch(console.error);
