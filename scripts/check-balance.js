const hre = require("hardhat");

async function main() {
  const addr = "0x097474D3327e4A44ECfCeff748acC0aa35addf80";
  const bal = await hre.ethers.provider.getBalance(addr);
  console.log("Balance:", hre.ethers.formatEther(bal), "ETH");

  const [owner] = await hre.ethers.getSigners();
  const ownerBal = await hre.ethers.provider.getBalance(owner.address);
  console.log("Owner balance:", hre.ethers.formatEther(ownerBal), "ETH");

  if (bal < hre.ethers.parseEther("1")) {
    console.log("Sending 100 ETH now...");
    const tx = await owner.sendTransaction({ to: addr, value: hre.ethers.parseEther("100") });
    await tx.wait();
    console.log("Sent! Tx:", tx.hash);
    const newBal = await hre.ethers.provider.getBalance(addr);
    console.log("New balance:", hre.ethers.formatEther(newBal), "ETH");
  }
}

main().catch(console.error);
