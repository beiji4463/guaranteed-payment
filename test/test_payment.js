const { ethers } = require("hardhat");

async function main() {
  const [, , account2, account3, account4, account5] = await ethers.getSigners();

  const factoryAddress = "0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9";
  const usdtAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

  const factory = await ethers.getContractAt("paymentfactory", factoryAddress);
  const usdt = await ethers.getContractAt("USDT", usdtAddress);

  const treasury = await factory.treasury();
  const gaspayer = account2;

  const testCases = [
    {
      label: "✅ 正常流程",
      identifier: "DB2025101710000500013:100005",
      user: account3,
      amount: ethers.parseUnits("100", 6),
      token: usdtAddress,
    },
    {
      label: "⚠️ 超额转账",
      identifier: "DB2025101710000500014:100015",
      user: account4,
      amount: ethers.parseUnits("200", 6),
      token: usdtAddress,
    },
    {
      label: "❌ 转错币种 (eth)",
      identifier: "DB2025101810000500001:100001",
      user: account5,
      amount: ethers.parseUnits("100", 18),
      token: ethers.ZeroAddress,
    },
  ];

  for (const t of testCases) {
    const salt = ethers.keccak256(ethers.solidityPacked(["string"], [t.identifier]));
    console.log(`\n=============================`);
    console.log(`测试: ${t.label}`);
    console.log(`业务标识: ${t.identifier}`);
    console.log(`Salt: ${salt}`);

    // 预测子合约地址
    const childAddr = await factory.computeaddress(salt);
    console.log(`预测子合约地址: ${childAddr}`);

    // --- 1️⃣ 转账
    if (t.token === ethers.ZeroAddress) {
      await t.user.sendTransaction({ to: childAddr, value: t.amount });
      console.log(`已转 ETH ${ethers.formatUnits(t.amount)} 到子合约`);
    } else {
      await usdt.connect(t.user).approve(childAddr, t.amount);
      await usdt.connect(t.user).transfer(childAddr, t.amount);
      console.log(`已转 ${ethers.formatUnits(t.amount, 6)} USDT 到子合约`);
    }

    // --- 2️⃣ 部署子合约
    const tx = await factory.connect(gaspayer).deploychild(salt, t.amount);
    const receipt = await tx.wait();

    const deployedEvent = receipt.logs.find(l => l.fragment?.name === "childdeployed");
    console.log(`部署事件触发，子合约地址: ${deployedEvent?.args?.child}`);

    // --- 3️⃣ 查询归集前余额
    const before = t.token === ethers.ZeroAddress
      ? await ethers.provider.getBalance(treasury)
      : await usdt.balanceOf(treasury);

    // --- 4️⃣ 归集资金
    const withdrawTx = await factory.connect(gaspayer).withdraw(salt, t.token);
    const withdrawReceipt = await withdrawTx.wait();

    const withdrawnEvent = withdrawReceipt.logs.find(l => l.fragment?.name === "withdrawn");
    if (withdrawnEvent) {
      console.log(`归集事件触发: token=${withdrawnEvent.args.token}, amount=${ethers.formatUnits(withdrawnEvent.args.withdrawn_amount, t.token === ethers.ZeroAddress ? 18 : 6)}`);
    }

    const after = t.token === ethers.ZeroAddress
      ? await ethers.provider.getBalance(treasury)
      : await usdt.balanceOf(treasury);

    console.log(`归集前余额: ${ethers.formatUnits(before, t.token === ethers.ZeroAddress ? 18 : 6)}`);
    console.log(`归集后余额: ${ethers.formatUnits(after, t.token === ethers.ZeroAddress ? 18 : 6)}`);
  }
}

main().catch(console.error);
